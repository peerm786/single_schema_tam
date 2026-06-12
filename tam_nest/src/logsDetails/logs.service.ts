import { Injectable, Logger } from '@nestjs/common';
import { Db } from 'mongodb';
import { BadRequestException, CustomException } from 'src/customException';
import { connectToMongo, getDb } from './mongoClient';
import axios from 'axios';
import * as stream from 'stream';

let db: Db
connectToMongo().then(async () => {
  db = await getDb();
  console.log('Database initialized');
}).catch((error) => {
  console.error('Error connecting to MongoDB:', error);
});

@Injectable()
export class LogsService {
  private readonly logger = new Logger(LogsService.name)

  constructor() { }

  async countDocuments(collectionName: any, findQuery: any): Promise<any> {
    let countDocumentsLists = db.collection(collectionName).countDocuments(findQuery)
    return countDocumentsLists
  }

  async findDocument(collectionName: any, findQuery: any, projectionValue?: any, Options?: any): Promise<any> {
    const collection = db.collection(collectionName);
    const { page = 0, limit = 0, sortOrder = 0 } = Options || {};

    const queryOptions: any = { projection: projectionValue, skip: page, limit: limit, sort: sortOrder };

    const result = await collection.find(findQuery, projectionValue ? queryOptions : {}).toArray();
    return result || 0;
  }

  async listCollections(collectionName?: string) {
    try {
      let collections: any = []
      let collectionList = await db.listCollections().toArray();
      collectionList.forEach(collection => {
        if (collectionName) {
          if (collection.name.includes(collectionName)) {
            collections.push(collection.name);
          }
        } else {
          collections.push(collection.name);
        }
      });
      if (collections.length > 0) {
        return collections
      } else {
        return 0
      }
    } catch (error) {
      throw error
    }
  }

  async getMongoProcessLogs(input, type): Promise<any> {
    try {
      this.logger.log('get MongoProcess started');

      const {
        tenant, user, FromDate, ToDate,
        fabric, appgroup, app,
        searchParam, page = 1, limit = 10, sortOrder
      } = input;

      if (!tenant) throw 'Invalid Payload'

      let fileName = `${tenant}-${app?.code || ''}`;
      const filter: any = {
        'CK': tenant,
      };
      if (user?.length > 0) {
        filter['USER'] = { $in: user };
      }

      if (fabric?.length > 0) {
        filter['FNK'] = { $in: fabric };
      }

      if (appgroup?.code) {
        filter['CATK'] = appgroup.code;
      }

      if (app?.code) {
        filter['AFGK'] = app.code;
      }

      if (FromDate || ToDate) {
        filter['DATE'] = {
          ...(FromDate && { $gte: FromDate }),
          ...(ToDate && { $lte: ToDate }),
        };
      }
      // console.log('Filter for MongoDB query:', filter);
      if (searchParam) {
        const regex = { $regex: searchParam, $options: 'i' };
        filter['$or'] = [
          { 'CK': regex },
          { 'FNGK': regex },
          { 'FNK': regex },
          { 'CATK': regex },
          { 'AFGK': regex },
          { 'AFK': regex },
          { 'AFVK': regex },
          { 'USER': regex },
          { 'DATE': regex },
          { 'UPID': regex },
        ];
      }
      const allCollections: any = await this.listCollections(fileName);
      if (!allCollections || !(Array.isArray(allCollections)) || allCollections?.length == 0) throw `Data not found in ${fileName}${type}`

      const targetCollections = allCollections.filter(name => name.endsWith(type));
      let sortingNum = (sortOrder === 'newest') ? -1 : (sortOrder === 'oldest') ? 1 : -1;

      const countPromises = targetCollections.map(name =>
        this.countDocuments(name, filter)
      );
      const counts = await Promise.all(countPromises);
      const totalDocuments = counts.reduce((sum, c) => sum + c, 0);
      const documentPromises = targetCollections.map(name =>
        this.findDocument(name, filter, { _id: 0 }, { skip: (page - 1) * limit, limit, sortOrder: { DateAndTime: sortingNum } })//value: 1 
      );
      const allDocs = (await Promise.all(documentPromises)).flat();
      //const paginatedData = allDocs.slice((page - 1) * limit, page * limit)//.map(d => d.value);

      this.logger.log('get MongoProcess completed');

      return {
        data: allDocs,
        page,
        limit,
        totalPages: Math.ceil(totalDocuments / limit),
        totalDocuments,
      };

    } catch (error: any) {
      console.error('ERROR', error);
      const message = error?.message || error;
      throw new BadRequestException(message);
    }
  }

  //___________________________ Seaweed Logs ____________________________

  async getSeaWeedPrcExpLog(input, type): Promise<any> {
    try {
      this.logger.log('Seaweed started');

      let { tenant, user, FromDate, ToDate, fabric, appgroup, app, searchParam, page, limit, sortOrder, generalKeys } = input;

      if (!tenant) throw new CustomException('Invalid Payload', 400);

      const fileName = `${tenant}${type}`;
      const generalKeysList = ['GENERALERRORS', 'LoginScreen'];
      const userArr: string[] = Array.isArray(user) ? user : user ? [user] : [];

      page = page || 1;
      limit = limit || 10;
      const sliceStart = (page - 1) * limit;

      const dateRange = this.buildDateRange(FromDate, ToDate);

      const allFiles = await this.listFiles('STE-TORUS-LOGS', fileName);

      const filesToDownload = allFiles.filter(file => {
        if (!file.includes(tenant)) return false;
        if (generalKeys === true) {
          return generalKeysList.some(key => file.includes(key));
        }
        if (dateRange.length && !dateRange.some(d => file.includes(d))) return false;
        if (userArr.length && !userArr.some(u => file.includes(u))) return false;
        if (fabric?.length && !fabric.some((f: string) => file.includes(f))) return false;
        if (appgroup?.code && !file.includes(appgroup.code)) return false;
        if (app?.code && !file.includes(app.code)) return false;
        return true;
      });

      if (filesToDownload.length === 0) throw new CustomException(`Data not found in ${fileName}`, 400);

      const downloadedChunks = await Promise.all(
        filesToDownload.map(file => this.downloadAndParseFile(file))
      );

      const fromMs = FromDate ? new Date(FromDate).getTime() : null;
      const toMs = ToDate ? (() => { const d = new Date(ToDate); d.setHours(23, 59, 59, 999); return d.getTime(); })() : null;

      const finalarr = downloadedChunks.flat().filter(item => {
        if (!item) return false;

        if (!generalKeys && generalKeysList.includes(item?.AFK)) return false;

        if (generalKeys && (fromMs !== null || toMs !== null)) {
          const t = new Date(item?.DateAndTime || item?.DATE).getTime();
          if (fromMs !== null && t < fromMs) return false;
          if (toMs !== null && t > toMs) return false;
        }

        if (userArr.length && !userArr.includes(item?.USER)) return false;

        if (searchParam) {
          return (
            item.CK?.includes(searchParam) ||
            item.FNGK?.includes(searchParam) ||
            item.FNK?.includes(searchParam) ||
            item.CATK?.includes(searchParam) ||
            item.AFGK?.includes(searchParam) ||
            item.AFK?.includes(searchParam) ||
            item.AFVK?.includes(searchParam) ||
            item.USER?.includes(searchParam) ||
            item.DATE?.includes(searchParam)
          );
        }

        return true;
      });

      if (finalarr.length === 0) throw new CustomException(`Data not found in ${fileName}`, 400);

      finalarr.sort((a, b) => {
        const dateA = new Date(a.DateAndTime || a.DATE).getTime();
        const dateB = new Date(b.DateAndTime || b.DATE).getTime();
        return sortOrder === 'oldest' ? dateA - dateB : dateB - dateA;
      });

      const totalDocuments = finalarr.length;
      const totalPages = Math.ceil(totalDocuments / limit);
      const finalArr = finalarr.slice(sliceStart, sliceStart + limit);

      this.logger.log('get seaweed completed');

      return { data: finalArr, page, limit, totalPages, totalDocuments };
    } catch (error: any) {
      console.log('error', error);

      throw new CustomException(
        error?.message || error?.response || error,
        error?.statusCode || error?.status || 500,
      );
    }
  }

  buildDateRange(fromDate?: string, toDate?: string): string[] {
    if (!fromDate && !toDate) return [];
    const currentDate = new Date(fromDate || new Date());
    const endDate = new Date(toDate || new Date());
    const dateArray: string[] = [];
    while (currentDate <= endDate) {
      dateArray.push(currentDate.toISOString().split('T')[0]);
      currentDate.setDate(currentDate.getDate() + 1);
    }
    return dateArray;
  }

  async listFiles(bucketName: string, prefixPath: string): Promise<string[]> {
    let basePath = `/${bucketName}/${prefixPath}`
    let allFiles: string[] = [];
    const traverse = async (path: string) => {
      try {
        let res = await axios.get(`${process.env.FILECDN_HOST}${path}?recursive=true&pretty=y`, {
          headers: {
            Accept: 'application/json',
          }, auth: {
            username: process.env.FILECDN_USERNAME!,
            password: process.env.FILECDN_PASSWORD!
          }
        });
        if (res?.data?.Entries) {
          const entries = res.data.Entries || [];
          for (const entry of entries) {
            const fullPath = entry.FullPath;
            const isDirectory = entry.FileSize === 0 && !entry.Mime;
            if (isDirectory) {
              await traverse(fullPath); // go deeper
            } else {
              allFiles.push(fullPath); // file found
            }
          }
        }
        else {
          allFiles = res?.data || [];
        }
      } catch (err: any) {
        return (`Failed to traverse ${path}:` + err?.response?.data || err.message)
      }
    };
    await traverse(basePath);
    return allFiles;
  }

  async getlogFormat(array1, array2) {

    let len
    if (array1.length > array2.length) {
      len = array1.length
    } else if (array2.length > array1.length) {
      len = array2.length
    } else {
      len = array1.length
    }

    const filteredArr: any = []
    for (let i = 0; i < len; i++) {
      for (let item of array1) {
        if (item.includes(array2[i])) {
          filteredArr.push(item)
        }
      }
    }
    return filteredArr
  }

  async downloadAndParseFile(fileName: string): Promise<any> {
    try {
      const streamUrl = `${process.env.FILECDN_HOST}${fileName}`;
      const response = await axios.get(streamUrl, {
        responseType: 'stream', auth: {
          username: process.env.FILECDN_USERNAME!,
          password: process.env.FILECDN_PASSWORD!
        }
      });
      const fileContent = await this.streamToString(response.data);
      const jsonData = JSON.parse(fileContent);
      return jsonData;
    } catch (error: any) {
      console.error('Download error:', error?.response?.status, error?.response?.data || error.message);
      throw new Error('Failed to download and parse file');
    }
  }

  streamToString = async (readableStream: stream.Readable): Promise<string> => {
    const chunks: Uint8Array[] = [];
    for await (const chunk of readableStream) {
      chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
    }
    return Buffer.concat(chunks).toString('utf-8');
  }
}

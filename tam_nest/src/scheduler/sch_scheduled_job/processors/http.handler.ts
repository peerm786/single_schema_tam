import { Injectable } from '@nestjs/common';
import axios, { AxiosRequestConfig } from 'axios';

@Injectable()
export class HttpHandler {
    
    async execute(scheduledJob: any, payload: any) {
        try {
            const jobConfig = scheduledJob.job_config as any;

            const apiUrl = jobConfig?.url;
            const apiMethod = jobConfig?.method;
            const apiParams = jobConfig?.params;
            const apiHeaders = jobConfig?.headers
            if (!apiUrl) throw new Error("API URL not found in job_config");
            if (!apiMethod) throw new Error("API method not found in job_config");

            payload = payload?.data || payload;

            console.log("Executing HTTP job:", { apiUrl, apiMethod, apiParams, payload });
            let response: any;
            switch (apiMethod) {
            case 'GET':
                response = await axios.get(apiUrl, { 
                    headers: apiHeaders,
                    params: payload  // GET params as query string
                });
                break;

            case 'POST':
                response = await axios.post(apiUrl, payload, { 
                    headers: apiHeaders 
                });
                break;

            case 'PATCH':
                response = await axios.patch(apiUrl, payload, { 
                    headers: apiHeaders 
                });
                break;

            case 'PUT':
                response = await axios.put(apiUrl, payload, { 
                    headers: apiHeaders 
                });
                break;

            case 'DELETE':
                response = await axios.delete(apiUrl, { 
                    headers: apiHeaders,
                    data: payload
                });
                break;

            default:
                throw new Error(`Unsupported HTTP method: ${apiMethod}`);
        }

        console.log("HTTP response:", response.data);
        return response.data;

        } catch (error) {
            console.log('ERROR', error);
            throw error;
        }`      `
    }

    async getDataFromTable(apiParams,method,url,data): Promise<any> {
        try {   
            let response,axiosParams = {}                    
          
            if(apiParams?.headers?.Authorization){
                axiosParams["headers"] = {
                    "Authorization" : apiParams.headers.Authorization,                    
                }
            }
            if(apiParams?.query){
                axiosParams["params"] = apiParams?.query
            }

            if(apiParams?.path){
                url = url + '/' + apiParams.path
            }

            // console.log('axiosParams',axiosParams);
            
            const requestConfig: AxiosRequestConfig = axiosParams             
           
            if(method == 'GET'){
                response = await axios.get(url,requestConfig);                   
            }else if(method == 'POST' && data){
                response = await axios.post(url,data,requestConfig);
            }else if(method == 'PATCH' && data){
                response = await axios.patch(url,data,requestConfig);
            }
            if ([200,201,204].includes(response?.status) && response?.data) {
                return response?.data;
            }        
        } catch (error) {
            throw error;
        }    
    }
}
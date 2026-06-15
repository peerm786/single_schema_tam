// // scripts/migrate-all-tenants.ts
// import { execSync } from 'child_process';
// import { Client } from 'pg';
// import { executeCdcSetup } from './cdc-setup';

// export async function pushTablesToTenantSchema(schema: string) {
//     const client = new Client({ connectionString: process.env.DATABASE_URL });
//     await client.connect();

//     const url = new URL(process.env.DATABASE_URL!);
//     if (schema) {
//         url.searchParams.set('schema', schema);
//     }

//     // 2. Run prisma db push scoped to this schema
//     // execSync(`npx prisma db push --skip-generate --accept-data-loss`, {
//     //     env: {
//     //         ...process.env,
//     //         // Override the schema in the URL
//     //         DATABASE_URL: url.toString(),
//     //     },
//     //     stdio: 'inherit',
//     // });

//     console.log(`✅ script prisma db push Done: ${schema}`);

//     await executeCdcSetup(schema);

//     await client.end();
// }


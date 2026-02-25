// using { NorthWind as external } from './external/NorthWind';

// service CatalogService {

//   @readonly
//   entity Products as projection on external.Products;

// }


using { NorthWind as external } from './external/NorthWind';
using { my.blog as db } from '../db/schema';

service CatalogService {

    // NorthWind External Service
    @readonly
    entity Products as projection on external.Products;

    // Your Entity
    entity ETBlanketTemplates as projection on db.ETBlanketTemplate;

    // Upload Table Entity
    entity FileUploads as projection on db.FileUploads;

    //  Action for Upload File
    action uploadFile(
        fileName    : String,
        mimeType    : String,
        fileContent : LargeString
    ) returns String;

    //  Action for Download File
    action downloadFile(
        ID : UUID
    ) returns LargeString;

    action downloadTemplate() returns LargeString;
}



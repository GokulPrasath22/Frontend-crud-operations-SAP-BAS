namespace my.blog;

using { cuid } from '@sap/cds/common';

entity ETBlanketTemplate : cuid {
    attachments              : String;
    jobsubjobcode             : String;
    jobsubjobCodeDescrition   : String;
    effectiveDate             : Date;
    projectExternalCode       : String;
    projectName               : String;
    expirationDate            : String;
    policyNumber              : String;
    etpDescription            : String;
    etpJustification          : String;
    etpCost                   : Decimal(15,2);
    etpCurrency               : String;
    jobReimbursible           : Boolean;
    approvers                 : String;
    comments                  : String;
    reference                 : String;
    system                    : SystemCode default 'BTP';
}

entity FileUploads : cuid {
    fileName     : String;
    mimeType     : String;
    fileContent  : LargeString;
    createdAt    : Timestamp;
}

type SystemCode : String enum {
    BTP;
    SAP;
    OTHER;
}

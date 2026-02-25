namespace my.blog;
using { cuid, managed } from '@sap/cds/common';

entity Mails : cuid, managed { 
    subject     : String(200);
    body        : LargeString; 
    recipient   : String(100);    
    isRead      : Boolean default false;
    isStarred   : Boolean default false;
    attachments : Composition of many Attachments on attachments.mail = $self;
    tasks       : Composition of many Tasks on tasks.related = $self;
}

entity Attachments : cuid {
    fileName  : String;
    mediaType : String;
    content   : LargeBinary @Core.MediaType: mediaType;
    mail      : Association to Mails; 
}

entity Tasks : cuid, managed {
    title    : String(100);
    deadline : Date;
    isDone   : Boolean default false;
    related  : Association to Mails;
}
using { my.blog as db } from '../db/schema';

// Inside your BlogService
// entity Attachments as projection on db.Attachments;

service BlogService {
  entity Attachments as projection on db.Attachments;
  entity Tasks as projection on db.Tasks; 
  entity Mails as projection on db.Mails; 
}
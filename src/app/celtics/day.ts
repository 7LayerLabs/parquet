import edition from "./edition.json";
export const dateLabel=new Date(edition.date+"T12:00:00Z").toLocaleDateString("en-US",{timeZone:"America/New_York", month:"short",day:"numeric",year:"numeric"});
export const stamp=(d:string)=>new Date(d).toLocaleTimeString("en-US",{timeZone:"America/New_York",hour:"numeric",minute:"2-digit"})+" ET";

import {getSeason} from "../../celtics/schedule";
export async function GET(){return Response.json(await getSeason(),{headers:{"Cache-Control":"no-store"}})}

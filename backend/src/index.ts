import { app } from "./app";
import { connectDB } from "./lib/db";
import env from "./lib/env";

await connectDB();
app.listen(env.PORT,()=>{console.log(`Server listening on PORT ${env.PORT}`)});
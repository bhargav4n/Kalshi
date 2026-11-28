import z from "zod";

const envSchema = z.object(
    {
        PORT : z.coerce.number().default(4000),
        DATABASE_URL : z.string().min(1),
        JWT_SECRET : z.string().min(1)
    }
)

// parse throws an error if validation fails.
// safeParse never throws. It returns an object telling you if it passed:
const env = envSchema.parse(process.env);
export default env;
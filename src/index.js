import dotenv from "dotenv"
dotenv.config({
  path: "./.env"
})

import connectDB from "./db/index.js"
import dns from "dns"

// Set custom DNS in development if local ISP has trouble resolving MongoDB SRV records
if (process.env.NODE_ENV !== "production") {
    dns.setServers(["1.1.1.1", "8.8.8.8"]);
}

import { app } from "./app.js"


connectDB()
    .then ( () =>{
        app.listen(process.env.PORT ||  8000, () =>{
                    console.log(`⚙️ Server is running at port : ${process.env.PORT}`);
        })
        app.get("/", (req, res) => {
        return res.status(200).json({
        success: true,
        message: "Placement & Job Tracker API is running"
    });
});
    })
    .catch((err) =>{
            console.log("MONGO db connection failed !!! ", err);

    })
import express from "express";
import { createClient } from "redis";

const client = createClient();
client.connect();

const app = express();

app.use(express.json())



app.post("/submission", (req, res) => {

    const userId = req.body.userId;
    const questionId = req.body.questionId;
    const code = req.body.code;
    const language = req.body.language;

    client.lPush("problems", JSON.stringify({userId, questionId, code, language}))

    res.json({
        message: "processing",
        
    })

})

app.post("/submission/:submissionId", (req, res) => {
    
})






app.listen(3000, () => {
    console.log("Server is running on http://localhost:3000");
});




import { createClient } from "redis";


const client = createClient()
client.connect()
    .then(async() => {
        while(1){
            const response = await client.rPop("problems");
            if(!response){
                await new Promise((r) => setTimeout(r, 1000));
                // console.log("Queue is empty");
                continue;
            }

            const parsedResponse = JSON.parse(response);
            const code = parsedResponse.code;
            const language = parsedResponse.language;

            console.log("processing question for user " + parsedResponse.userId);

            if(language === "cpp"){
                console.log("Running users C++ code");
                await new Promise((r) => setTimeout(r, 10000))
            }


            if(language === "javascript"){
                console.log("Running users javascript code");
                await new Promise((r) => setTimeout(r, 2000))
            }

        }
    })
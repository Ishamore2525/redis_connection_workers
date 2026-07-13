import { useState, useRef } from 'react';
import './App.css'
import {Button} from "./components/ui/button";
import axios from "axios";

const BACKEND_URL = "http://localhost:3000"



function App() {

  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  const [status, setStatus] = useState();
  const [output, setOutput] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("cpp");


  async function pollBackend(submissionId: string){
      try {
    const response = await axios.get(`${BACKEND_URL}/submission/${submissionId}`);
    if (response.data.submission.status != "Processing") {
      setStatus(response.data.submission.status);
      setOutput(response.data.submission.output);
    } else {
      await new Promise(r => setTimeout(r, 3000));
      pollBackend(submissionId);
    }
  } catch (err) {
    console.error("Polling failed:", err);
    setStatus("Error");
    setOutput("Failed to fetch submission status");
  }
  }

  return <div className="h-screen w-screen flex ">

    <div className="flex-1 h-screen  m-4">
        <div className="flex justify-between">
          <div>
              <Button variant={selectedLanguage == "cpp" ? "destructive" : "outline"} onClick={() => setSelectedLanguage("cpp")}>CPP</Button>
              <Button variant={selectedLanguage == "javascript" ? "destructive" : "outline"} onClick={() => setSelectedLanguage("javascript") }>Javascript</Button>
              <Button variant={selectedLanguage == "python" ? "destructive" : "outline"} onClick={() => setSelectedLanguage("python")}>Python</Button>
          </div>

          <div>
              <Button variant={"outline"} onClick={ async () =>{
                setStatus("Processing");
                setOutput("");
                  const response = await axios.post(`${BACKEND_URL}/submission`, {
                    code: textAreaRef.current!.value,
                    language: selectedLanguage
                  });

                  pollBackend(response.data.id);
              }}>Submit</Button>
          </div>
          
        </div>
        <textarea ref={textAreaRef} className="h-screen w-full border rounded-xl mt-3 p-2" rows={200}>

        </textarea>
    </div>

    <div className="flex-1 h-screen bg-red-200">

      <div>
        {status}
      </div>
      <div>
        {output}
      </div>
      
    </div>

  </div>
  
}

export default App

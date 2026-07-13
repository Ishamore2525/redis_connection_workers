import { createClient } from "redis";
import fs from "fs";
import path from "path";
import { spawn } from "child_process";
import { prisma } from "./db/db";

const client = createClient();
// NOTE: no bare client.connect() here — delete it if it's still present

function runProcess(cmd: string, args: string[]): Promise<{ exitCode: number | null; output: string }> {
  return new Promise((resolve) => {
    const proc = spawn(cmd, args);
    let output = "";

    proc.stdout.on("data", (chunk) => { output += chunk.toString(); });
    proc.stderr.on("data", (chunk) => { output += chunk.toString(); });

    proc.on("exit", (exitCode) => {
      resolve({ exitCode, output });
    });

    proc.on("error", (err) => {
      resolve({ exitCode: 1, output: `Execution error: ${err.message}` });
    });
  });
}

client.connect().then(async () => {
  const codeDir = path.join(__dirname, "code");
  fs.mkdirSync(codeDir, { recursive: true });

  while (1) {
    const response = await client.rPop("problems");
    if (!response) {
      await new Promise((r) => setTimeout(r, 1000));
      continue;
    }

    try {
      const parsedResponse = JSON.parse(response);
      const { code, language, submissionId } = parsedResponse;

      console.log("processing submission " + submissionId);

      let result: { exitCode: number | null; output: string };

      if (language === "cpp") {
        const filePath = path.join(codeDir, "a.cpp");
        const outPath = path.join(codeDir, "out");
        fs.writeFileSync(filePath, code);

        const compile = await runProcess("g++", [filePath, "-o", outPath]);
        if (compile.exitCode !== 0) {
          result = compile;
        } else {
          result = await runProcess(outPath, []);
        }
      } else if (language === "javascript") {
        const filePath = path.join(codeDir, "a.js");
        fs.writeFileSync(filePath, code);
        result = await runProcess("node", [filePath]);
      } else if (language === "python") {
        const filePath = path.join(codeDir, "a.py");
        fs.writeFileSync(filePath, code);
        result = await runProcess("python", [filePath]);
      } else {
        result = { exitCode: 1, output: "Unsupported language" };
      }

      await prisma.submissions.update({
        where: { id: submissionId },
        data: {
          status: result.exitCode === 0 ? "Success" : "Failure",
          output: result.output,
        },
      });
    } catch (err) {
      console.error("Failed to process submission:", err);
    }
  }
});
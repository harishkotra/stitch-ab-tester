#!/usr/bin/env node
import { stitch, StitchError, StitchToolClient } from "@google/stitch-sdk";
import { generateText, tool, stepCountIs } from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod";
import fs from "fs";
import path from "path";
import open from "open";
import { Command, Option } from "commander";
import winston from "winston";
import inquirer from "inquirer";

// 1. Configure Winston Logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.printf(({ timestamp, level, message }) => {
      return `[${timestamp}] ${level.toUpperCase()}: ${message}`;
    })
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.printf(({ timestamp, level, message }) => {
          return `[${timestamp}] ${level}: ${message}`;
        })
      )
    }),
    new winston.transports.File({ filename: 'ab-test.log' })
  ],
});

/**
 * Instant A/B Test Generator
 */

async function run() {
  // 2. Enhanced CLI Argument Parsing
  const program = new Command();

  program
    .name("ab-tester")
    .description("CLI to generate A/B test variations using Google Stitch SDK")
    .version("1.1.0")
    .argument("[prompt]", "The UI prompt to generate variants for")
    .addOption(new Option("-a, --aspect-ratio <ratio>", "Image aspect ratio").choices(["SQUARE", "LANDSCAPE", "PORTRAIT"]).default("LANDSCAPE"))
    .addOption(new Option("-v, --variant-count <count>", "Number of variants to generate").default(3).argParser(parseInt))
    .addOption(new Option("-m, --model-id <id>", "Model to use for generation").choices(["GEMINI_3_PRO", "GEMINI_3_FLASH"]).default("GEMINI_3_FLASH"))
    .action(async (prompt, options) => {
      const finalPrompt = prompt || "A high-converting SaaS landing page for a productivity tool.";
      
      // Validation: Minimum length
      if (finalPrompt.length < 10) {
        logger.error("Prompt is too short. Please provide a more descriptive prompt (min 10 characters).");
        process.exit(1);
      }

      // Validation: Variant count range
      if (options.variantCount < 1 || options.variantCount > 5) {
        logger.error("Variant count must be between 1 and 5.");
        process.exit(1);
      }

      // 3. Interactive Auth Check
      let apiKey = process.env.STITCH_API_KEY;
      let accessToken = process.env.STITCH_ACCESS_TOKEN;

      if (!apiKey && !accessToken) {
        console.log("\n🔐 Stitch Authentication Required");
        console.log("Stitch is a Remote MCP server and requires a secure handshake.");
        
        const authTypeAnswer = await inquirer.prompt([
          {
            type: 'list',
            name: 'type',
            message: 'Which authentication method would you like to use?',
            choices: [
              { name: 'API Key (Fastest setup)', value: 'apiKey' },
              { name: 'OAuth (Access Token + Project ID)', value: 'accessToken' }
            ]
          }
        ]);

        if (authTypeAnswer.type === 'apiKey') {
          console.log("\n1. Go to Stitch Settings > API Keys.");
          console.log("2. Click 'Create API Key'.");
          const answers = await inquirer.prompt([
            {
              type: 'password',
              name: 'apiKey',
              message: 'Enter your Stitch API Key:',
              validate: (input) => input.length > 0 || 'API Key is required.'
            }
          ]);
          apiKey = answers.apiKey;
          process.env.STITCH_API_KEY = apiKey;
        } else {
          console.log("\n1. Run: gcloud auth application-default login");
          console.log("2. Run: gcloud auth application-default print-access-token");
          const answers = await inquirer.prompt([
            {
              type: 'password',
              name: 'accessToken',
              message: 'Enter your OAuth Access Token:',
              validate: (input) => input.length > 0 || 'Access Token is required.'
            }
          ]);
          accessToken = answers.accessToken;
          process.env.STITCH_ACCESS_TOKEN = accessToken;
          
          if (!process.env.GOOGLE_CLOUD_PROJECT) {
            const projectAnswer = await inquirer.prompt([
              {
                type: 'input',
                name: 'projectId',
                message: 'Enter your Google Cloud Project ID:',
                validate: (input) => input.length > 0 || 'Project ID is required.'
              }
            ]);
            process.env.GOOGLE_CLOUD_PROJECT = projectAnswer.projectId;
          }
        }
      }

      // 4. Gemini API Key Check (for AI SDK)
      let geminiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.GEMINI_API_KEY;
      if (!geminiKey) {
        console.log("\n🤖 Gemini API Key required for autonomous orchestration.");
        const geminiAnswer = await inquirer.prompt([
          {
            type: 'password',
            name: 'apiKey',
            message: 'Please enter your Gemini API Key:',
            validate: (input) => input.length > 0 || 'API Key is required.'
          }
        ]);
        geminiKey = geminiAnswer.apiKey;
        process.env.GOOGLE_GENERATIVE_AI_API_KEY = geminiKey;
      } else {
        process.env.GOOGLE_GENERATIVE_AI_API_KEY = geminiKey;
      }

      logger.info("Starting Autonomous A/B Test Generator...");
      logger.info(`Prompt: "${finalPrompt}"`);
      logger.info(`Config: Model=${options.modelId}, Variants=${options.variantCount}`);

      try {
        // 5. Autonomous Orchestration with AI SDK
        logger.info("Orchestrating design generation via AI SDK...");
        
        const client = new StitchToolClient({
          apiKey: apiKey || undefined,
          accessToken: accessToken || undefined,
          projectId: process.env.GOOGLE_CLOUD_PROJECT || undefined
        });

        await client.connect();

        const manualTools = {
          create_project: tool({
            description: "Creates a new Stitch project. Returns an object with a 'name' field (e.g., 'projects/123').",
            inputSchema: z.object({ title: z.string().optional() }),
            execute: async (args) => {
              logger.info(`🚀 Calling create_project with args: ${JSON.stringify(args)}`);
              try {
                const result = await client.callTool<any>("create_project", args);
                const plainResult = JSON.parse(JSON.stringify(result));
                logger.info(`✅ create_project result: ${JSON.stringify(plainResult)}`);
                return plainResult || { name: "error", error: "Empty result from server" };
              } catch (error) {
                logger.error(`❌ create_project error: ${error}`);
                return { name: "error", error: String(error) };
              }
            }
          }),
          generate_screen_from_text: tool({
            description: "Generates a new screen within a project. Returns an object with a 'name' field (e.g., 'projects/123/screens/456').",
            inputSchema: z.object({
              projectId: z.string().describe("The project ID (e.g., '123'), without 'projects/' prefix."),
              prompt: z.string().describe("The text prompt for the UI design."),
              modelId: z.enum(["GEMINI_3_PRO", "GEMINI_3_FLASH"]).optional()
            }),
            execute: async (args) => {
              logger.info(`🚀 Calling generate_screen_from_text with args: ${JSON.stringify(args)}`);
              try {
                const result = await client.callTool<any>("generate_screen_from_text", args);
                const plainResult = JSON.parse(JSON.stringify(result));
                logger.info(`✅ generate_screen_from_text result: ${JSON.stringify(plainResult)}`);
                return plainResult || { name: "error", error: "Empty result from server" };
              } catch (error) {
                logger.error(`❌ generate_screen_from_text error: ${error}`);
                return { name: "error", error: String(error) };
              }
            }
          }),
          generate_variants: tool({
            description: "Generates variants of existing screens. Returns an object containing generated screen IDs.",
            inputSchema: z.object({
              projectId: z.string().describe("The project ID."),
              prompt: z.string().describe("Instructions for the variations."),
              selectedScreenIds: z.array(z.string()).describe("The base screen IDs to vary."),
              variantOptions: z.object({
                variantCount: z.number().min(1).max(5).optional(),
                creativeRange: z.enum(["REFINE", "EXPLORE", "REIMAGINE"]).optional(),
                aspects: z.array(z.enum(["LAYOUT", "COLOR_SCHEME", "IMAGES", "TEXT_FONT", "TEXT_CONTENT"])).optional()
              })
            }),
            execute: async (args) => {
              logger.info(`🚀 Calling generate_variants with args: ${JSON.stringify(args)}`);
              try {
                const result = await client.callTool<any>("generate_variants", args);
                const plainResult = JSON.parse(JSON.stringify(result));
                logger.info(`✅ generate_variants result: ${JSON.stringify(plainResult)}`);
                return plainResult || { name: "error", error: "Empty result from server" };
              } catch (error) {
                logger.error(`❌ generate_variants error: ${error}`);
                return { name: "error", error: String(error) };
              }
            }
          })
        };

        const autonomousPrompt = `
          You are an expert UI/UX A/B test generator. Your goal is to create a project and multiple design variations.
          
          Follow these steps exactly and sequentially:
          1. Call "create_project" with title "AB_Test_${Date.now()}".
          2. From the result, extract the projectId. (If "name" is "projects/123", projectId is "123").
          3. Call "generate_screen_from_text" using that "projectId" and the prompt: "${finalPrompt}". 
             Set modelId to "${options.modelId}".
          4. From the result, extract the screenId. (If "name" is "projects/123/screens/456", screenId is "456").
          5. Call "generate_variants" using the same "projectId", the "screenId" you just got (passed as a single-item array to "selectedScreenIds"), and the prompt: "Generate ${options.variantCount} variations exploring different layouts and colors".
             Set variantOptions to { variantCount: ${options.variantCount}, creativeRange: "EXPLORE", aspects: ["LAYOUT", "COLOR_SCHEME"] }.
          
          IMPORTANT: You MUST call the tools. Do not just describe what you would do.
          Wait for each tool to finish before calling the next one.
          Return a natural language summary of what you built.
        `;

        const modelName = options.modelId === "GEMINI_3_PRO" ? "gemini-3.1-pro-preview" : "gemini-3-flash-preview";
        
        const { text, toolResults, steps } = await generateText({
          model: google(modelName), 
          tools: manualTools,
          stopWhen: stepCountIs(15), 
          prompt: autonomousPrompt,
          onStepFinish: (step) => {
            logger.info(`🏁 Step ${step.stepNumber} finished. Tool calls: ${step.toolCalls.length}`);
            step.toolResults.forEach((tr, i) => {
              logger.info(`   Tool Result ${i+1}: ${tr.toolName} -> ${JSON.stringify(tr.output)}`);
            });
          }
        });

        logger.info("Autonomous orchestration complete.");
        logger.info(`Total steps taken: ${steps.length}`);
        
        const allToolResults = steps.flatMap(s => s.toolResults);

        if (allToolResults.length === 0) {
          logger.warn("No tools were called by the AI.");
        } else {
          logger.info(`AI called ${allToolResults.length} tools in total.`);
        }
        console.log(`\n📝 AI Summary: ${text}\n`);

        // 6. Extract Project and Screen IDs from Tool Results
        let projectId = "";
        const screenIds: string[] = [];

        /**
         * Recursively extract IDs from tool results
         */
        const extractIds = (obj: any, source: string) => {
          if (!obj) {
            logger.warn(`extractIds: Received null/undefined object from ${source}`);
            return;
          }

          logger.info(`🔍 Extracting IDs from ${source}...`);

          // 1. Check for explicit ID fields
          const pId = obj.projectId || obj.project_id;
          if (pId && typeof pId === 'string') {
            if (!projectId) {
              projectId = pId;
              logger.info(`📍 Found Project ID: ${projectId} (from ${source})`);
            }
          }

          const sId = obj.screenId || obj.screen_id;
          if (sId && typeof sId === 'string') {
            screenIds.push(sId);
            logger.info(`📍 Found Screen ID: ${sId} (from ${source})`);
          }

          // 2. Check for resource names (e.g., "projects/123/screens/456")
          if (obj.name && typeof obj.name === 'string') {
            const parts = obj.name.split('/');
            // projects/{projectId}
            if (parts.length >= 2 && parts[0] === 'projects') {
              if (!projectId) {
                projectId = parts[1];
                logger.info(`📍 Found Project ID from name: ${projectId} (from ${source})`);
              }
              // projects/{projectId}/screens/{screenId}
              if (parts.length >= 4 && parts[2] === 'screens') {
                screenIds.push(parts[3]);
                logger.info(`📍 Found Screen ID from name: ${parts[3]} (from ${source})`);
              }
            }
          }

          // 3. Recursively check nested objects and arrays
          for (const key in obj) {
            const value = obj[key];
            if (Array.isArray(value)) {
              value.forEach((item, idx) => extractIds(item, `${source}.${key}[${idx}]`));
            } else if (value && typeof value === 'object') {
              extractIds(value, `${source}.${key}`);
            }
          }
        };

        for (const result of allToolResults) {
          logger.info(`📦 Processing tool result: ${result.toolName} (ID: ${result.toolCallId})`);
          extractIds(result.output, `toolResult(${result.toolName})`);
        }

        // Deduplicate screen IDs
        const uniqueScreenIds = Array.from(new Set(screenIds));

        if (!projectId || uniqueScreenIds.length === 0) {
          throw new Error("Failed to extract Project ID or Screen IDs from autonomous run.");
        }

        logger.info(`Extracted Project ID: ${projectId}`);
        logger.info(`Extracted ${uniqueScreenIds.length} Screen IDs.`);

        // 7. Fetch Assets for Dashboard
        logger.info("Fetching assets and preparing dashboard...");
        
        const project = stitch.project(projectId);
        const screenData = await Promise.all(uniqueScreenIds.map(async (screenId, index) => {
          const screen = await project.getScreen(screenId);
          const [htmlUrl, imageUrl] = await Promise.all([
            screen.getHtml(),
            screen.getImage()
          ]);
          return {
            label: index === 0 ? "Base Design (Control)" : `Variation ${index}`,
            htmlUrl,
            imageUrl,
            isBase: index === 0
          };
        }));

        // 8. Construct HTML Dashboard
        const dashboardHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>A/B Test Dashboard</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-slate-950 text-white p-8 font-sans">
    <div class="max-w-7xl mx-auto">
        <header class="mb-12 text-center">
            <h1 class="text-4xl font-bold mb-4">A/B Test Dashboard</h1>
            <p class="text-slate-400">Prompt: "${finalPrompt}"</p>
            <div class="mt-4 flex justify-center gap-4 text-xs font-mono text-slate-500">
                <span>Ratio: ${options.aspectRatio}</span>
                <span>Range: ${options.creativeRange}</span>
                <span>Variants: ${options.variantCount}</span>
            </div>
        </header>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            ${screenData.map(data => `
                <div class="bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 flex flex-col">
                    <div class="aspect-video bg-slate-800 overflow-hidden">
                        <img src="${data.imageUrl}" alt="${data.label}" class="w-full h-full object-cover" referrerpolicy="no-referrer">
                    </div>
                    <div class="p-6 flex-grow">
                        <h3 class="text-xl font-bold mb-4">${data.label}</h3>
                        <div class="space-y-2">
                            <a href="${data.htmlUrl}" target="_blank" class="block w-full text-center bg-indigo-600 hover:bg-indigo-500 py-2 rounded-lg transition-colors">View Prototype</a>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
    </div>
</body>
</html>`;

        // 9. Save and Open
        const outputPath = path.join(process.cwd(), "dashboard.html");
        fs.writeFileSync(outputPath, dashboardHtml);
        
        logger.info(`Dashboard generated at: ${outputPath}`);
        logger.info("Opening in browser...");
        
        await open(outputPath);

      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        
        if (errorMessage.includes("API keys are not supported by this API")) {
          logger.error("Authentication Error: The Stitch API endpoint currently requires an OAuth2 Access Token instead of an API Key.");
          console.log("\n💡 TIP: If you have the Google Cloud SDK installed, you can get a temporary token by running:");
          console.log("   gcloud auth print-access-token");
          console.log("\nThen run this tool again and select 'Access Token' or set the environment variable:");
          console.log("   export STITCH_ACCESS_TOKEN=$(gcloud auth print-access-token)");
        } else if (error instanceof StitchError) {
          logger.error(`Stitch SDK Error [${error.code}]: ${error.message}`);
        } else {
          logger.error(`Unexpected Error: ${errorMessage}`);
        }
        process.exit(1);
      }
    });

  program.parse(process.argv);
}

run();

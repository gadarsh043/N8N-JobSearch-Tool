# AI-Powered Job Search & Lead Generation Engine

An end-to-end automation pipeline built in **n8n** that aggregates, filters, and analyzes 500+ daily job leads. It utilizes local LLMs (Ollama) to perform technical match scoring and personalized cover letter generation.

## 🚀 System Architecture
1. **Data Ingestion**: Job scraping via the Apify API (single scraper configured).
2. **Deduplication**: Custom JavaScript logic to remove duplicates using a composite key (`company-title-url`).
3. **Multi-Stage Filtering**: 
   - **Filter 1**: Junk exclusion (removes non-tech roles: Animal, Judicial, Clerk, Medical, Nursing, Therapist, Court, Assistant, Receptionist).
   - **Filter 2**: Technical inclusion (keeps jobs with keywords: Developer, Engineer, Frontend, Fullstack, Data Science, Vue, React, Node, Python, Software).
4. **LLM Analysis Layer**:
   - **Model**: Local Qwen 2.5 (7B) via Ollama for cost-efficient processing.
   - **Logic**: Performs a "Visa Gate" check and technical fit scoring (0-100).
   - **Generation**: Drafts 3-paragraph tailored cover letters based on specific resume highlights.
   - **Output**: Generates structured JSON with `company_name`, `job_title`, `job_url`, `visa_denied`, `match_score`, `company_values`, and `cover_letter`.
5. **Data Validation**: "Check Fields" node ensures `job_url` is properly set from LLM output.
6. **Final Filtering**: Filters jobs where `visa_denied = false` AND `match_score >= 40`.
7. **Final Export**: Appends high-scoring leads to a persistent Google Sheets tracker with columns: Company Name, Job Title, Job URL, Match Score, Cover Letter, Status.

## 🛠 Tech Stack
- **Orchestration**: n8n
- **AI/LLM**: Ollama (Qwen 2.5:7b)
- **Data Sourcing**: Apify API (Actor ID: RIGGeqD6RqKmlVoQU)
- **Logic**: Node.js / JavaScript (Code node for deduplication)
- **Database**: Google Sheets API

## 🚀 Installation & Setup Guide

### Step 1: Install Docker Desktop

Docker packages n8n and all its dependencies into one reliable container.

1. **Download**: Visit [docker.com](https://www.docker.com/products/docker-desktop) and download the installer for your OS (Windows or Mac).

2. **Installation**:
   - **Windows**: Run the installer and ensure "Use WSL 2 instead of Hyper-V" is checked when prompted.
   - **Mac**: Drag the Docker icon to your Applications folder and follow the prompts.

3. **Restart**: Once installation finishes, restart your computer to ensure all background virtualization services are active.

4. **Verify**: Open your terminal (PowerShell on Windows or Terminal on Mac) and type:
   ```bash
   docker --version
   ```
   You should see a version number (e.g., `Docker version 28.0.4`).

### Step 2: Create a Persistent Volume

If you run n8n without a volume, all your data will disappear when the container stops.

In your terminal, run this command to create permanent storage for n8n:

```bash
docker volume create n8n_data
```

**Alternative**: In Docker Desktop app, go to the Volumes tab and click "Create a volume" with the name `n8n_data`.

### Step 3: Launch n8n with Auto-Restart

Run the following command in your terminal to start n8n. This includes a "restart" flag so n8n boots up automatically every time you turn on your computer.

```bash
docker run -d --name n8n -p 5678:5678 -v n8n_data:/home/node/.n8n --restart always --add-host=host.docker.internal:host-gateway n8nio/n8n
```

**What this command does**:
- `-d`: Runs n8n in the background
- `--name n8n`: Labels your container for easy management
- `-p 5678:5678`: Sets the port to access n8n in your browser
- `-v n8n_data:/home/node/.n8n`: Connects the volume to n8n's internal storage
- `--restart always`: Forces Docker to restart n8n if it crashes or your PC reboots (crucial for 24/7 use)
- `--add-host=host.docker.internal:host-gateway`: Allows n8n to connect to Ollama running on your host machine

### Step 4: Access n8n

1. Open your web browser and go to: `http://localhost:5678`
2. Follow the initial setup screens to create your admin account
3. Import the workflow:
   - Click "Workflows" → "Import from File"
   - Select `workflow/N8n Job Search.json`

### Step 5: Install Ollama

1. **Download and install**: Visit [ollama.com](https://ollama.com) and download Ollama for your OS
2. **Pull the model**: Open your terminal and run:
   ```bash
   ollama pull qwen2.5:7b
   ```
3. **Verify**: Ollama will now stay running in the background as a local API

### Step 6: Connect n8n to Ollama

1. In n8n, open your workflow and find the "Ollama Chat Model" node
2. Configure the connection:
   - **Base URL**: `http://host.docker.internal:11434` (since n8n is in Docker)
   - **Model Name**: `qwen2.5:7b` (exactly as you downloaded)

### Step 7: Configure Additional Credentials

1. **Apify API**: 
   - Create an account at [Apify.com](https://apify.com)
   - Get your API token from the account settings
   - In n8n, add the token to the "Scrapper Node" credentials

2. **Google Sheets**: 
   - In n8n, click on the "Add to Sheet" node
   - Connect your Google account via OAuth2
   - Select your target spreadsheet

### Step 8: Prevent Your Desktop from Sleeping

For n8n to run your job-scraping workflows 24/7, your computer must stay powered on and connected to the internet.

**Windows Settings**:
- Go to Settings > System > Power & battery
- Under Screen and sleep, set "When plugged in, put my device to sleep" to **Never**
- **Pro Tip**: Use the free Microsoft PowerToys "Awake" utility to keep your PC awake indefinitely with one click from the taskbar

**Mac Settings**:
- Go to System Settings > Battery (or Energy for desktops)
- Click Options and turn on "Prevent automatic sleeping when the display is off" (ensure you are plugged into power)
- **Pro Tip**: Use the free app Amphetamine to keep your Mac awake even when the lid is closed

## 🔧 Managing Your n8n Instance

**To stop n8n**:
```bash
docker stop n8n
```

**To start n8n again**:
```bash
docker start n8n
```

**To check if it's running**:
```bash
docker ps
```

**To view n8n logs**:
```bash
docker logs n8n
```

**To restart n8n**:
```bash
docker restart n8n
```
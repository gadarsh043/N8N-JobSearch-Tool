// Get all jobs from the previous Merge node
const allJobs = $input.all();

const uniqueJobs = [];
const seenKeys = new Set();

for (const item of allJobs) {
    const raw = item.json;

    // 1. Identify Company (Check 'organization' first, then 'companyName')
    const company = (raw.organization || raw.companyName || "unknown").toLowerCase().trim();
    
    // 2. Identify Title (Check 'title' then 'job_title')
    const title = (raw.title || raw.job_title || "untitled").toLowerCase().trim();

    // 3. Identify URL (This is the most unique identifier)
    const jobUrl = raw.url || raw.job_url || "";

    // Create a composite key to detect true duplicates
    const uniqueKey = `${company}-${title}-${jobUrl}`;

    // 4. Only add if this specific job (Company + Title + URL) hasn't been seen
    if (!seenKeys.has(uniqueKey)) {
        seenKeys.add(uniqueKey);
        uniqueJobs.push(item);
    }
}

// Return the cleaned list
return uniqueJobs;
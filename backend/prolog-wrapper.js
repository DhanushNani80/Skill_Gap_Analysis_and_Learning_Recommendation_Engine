const pl = require('tau-prolog');
const fs = require('fs');
const path = require('path');

// Extract input argument
const inputRaw = process.argv[2];
if (!inputRaw) {
    console.error("No input provided");
    process.exit(1);
}

let inputData;
try {
    const decoded = Buffer.from(inputRaw, 'base64').toString('utf8');
    inputData = JSON.parse(decoded);
} catch (e) {
    console.error("Invalid JSON input");
    process.exit(1);
}

const { scores, frontend_skills_pool, backend_skills_pool } = inputData;

// Generate Prolog facts from the input
let dynamicFacts = "";

// Map frontend and backend pool facts
frontend_skills_pool.forEach(s => { dynamicFacts += `frontend_skill(${s}).\n`; });
backend_skills_pool.forEach(s => { dynamicFacts += `backend_skill(${s}).\n`; });

// Map scores facts
Object.keys(scores).forEach(skill => {
    dynamicFacts += `score(${skill}, ${scores[skill]}).\n`;
});

// Read project.pl
const prologFile = path.join(__dirname, '..', 'prolog', 'project.pl');
const prologLogic = fs.readFileSync(prologFile, 'utf8');

// Combine facts and rules
const program = dynamicFacts + "\n" + prologLogic;

// Initialize tau-prolog session
const session = pl.create(1000);

// Helper to wrap query logic
function queryProlog(queryStr) {
    return new Promise((resolve) => {
        session.query(queryStr, {
            success: function(goal) {
                const results = [];
                const collectAnswers = function() {
                    session.answer({
                        success: function(answer) {
                            results.push(answer);
                            collectAnswers(); // Look for more answers
                        },
                        error: function(err) { resolve(results); },
                        fail: function() { resolve(results); },
                        limit: function() { resolve(results); }
                    });
                };
                collectAnswers();
            },
            error: function(err) { resolve([]); }
        });
    });
}

async function run() {
    session.consult(program, {
        success: async function() {
            // 1. Check readiness
            const feReadyAnswers = await queryProlog("frontend_ready.");
            const beReadyAnswers = await queryProlog("backend_ready.");
            const fsReadyAnswers = await queryProlog("full_stack_ready.");
            
            const feReady = feReadyAnswers.length > 0;
            const beReady = beReadyAnswers.length > 0;
            const fsReady = fsReadyAnswers.length > 0;

            // 2. Identify weak skills
            const weakAnswers = await queryProlog("weak_skill(X).");
            const weakSkills = weakAnswers.map(ans => ans.lookup('X').id); // extract atom id

            // 3. Generate recommendations for weak skills
            const recommendations = {};
            weakSkills.forEach(skill => {
                recommendations[skill] = `Focus on improving fundamental concepts in ${skill.toUpperCase()}. Consider reviewing practice exercises and documentation.`;
            });

            const result = {
                readiness: {
                    frontend: feReady,
                    backend: beReady,
                    full_stack: fsReady
                },
                skillGaps: weakSkills,
                recommendations: recommendations
            };

            console.log(JSON.stringify(result));
        },
        error: function(err) {
            console.error("Error consulting Prolog program", err);
            process.exit(1);
        }
    });
}

run();

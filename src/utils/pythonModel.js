const { execFile } = require("child_process");
const path = require("path");

const MODEL_PATH = path.join(__dirname, "../../ai/model.py");
const PYTHON_CANDIDATES = [...new Set([process.env.PYCLASS_PYTHON, "python3", "python"].filter(Boolean))];

function parseModelOutput(stdout) {
    const output = String(stdout || "").trim();

    if (!output) {
        throw new Error("Python model returned no output");
    }

    const result = JSON.parse(output);

    if (result && result.error) {
        const error = new Error(result.error);
        error.statusCode = result.statusCode || 400;
        throw error;
    }

    return result;
}

function executeModel(executable, task, payload) {
    return new Promise((resolve, reject) => {
        execFile(
            executable,
            [MODEL_PATH, task, JSON.stringify(payload)],
            { timeout: 10000, maxBuffer: 1024 * 1024 },
            (error, stdout, stderr) => {
                if (!error) {
                    try {
                        resolve(parseModelOutput(stdout));
                    } catch (parseError) {
                        reject(parseError);
                    }
                    return;
                }

                try {
                    parseModelOutput(stdout);
                } catch (parseError) {
                    if (parseError.statusCode === 400) {
                        reject(parseError);
                        return;
                    }
                }

                reject(new Error(
                    [String(stderr || "").trim(), String(stdout || "").trim(), error.message]
                        .filter(Boolean)
                        .join(" | ")
                ));
            }
        );
    });
}

async function runPythonModel(task, payload) {
    const failures = [];

    for (const executable of PYTHON_CANDIDATES) {
        try {
            return await executeModel(executable, task, payload);
        } catch (error) {
            if (error.statusCode === 400) {
                throw error;
            }

            failures.push(`${executable}: ${error.message}`);
        }
    }

    const error = new Error(failures.join(" | ") || "No Python interpreter is available");
    error.statusCode = 500;
    throw error;
}

module.exports = { runPythonModel };

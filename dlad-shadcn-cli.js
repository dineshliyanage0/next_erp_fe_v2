#!/usr/bin/env node
import { fileURLToPath } from 'url';
import { dirname } from 'path';

import axios from "axios";
import fs from "fs";
import path from "path";
import readline from "readline";
import chalk from "chalk";

const EXCLUDES = ['layouts', 'pages', 'authenticated-page'];
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function createDirectory(directory) {
    if (!fs.existsSync(directory)) {
        fs.mkdirSync(directory, { recursive: true });
    }
}

function getGitHubTokenFromNpmrc() {
    try {
        const npmrcPath = path.join(process.cwd(), '.npmrc');
        const npmrcContent = fs.readFileSync(npmrcPath, 'utf-8');
        const tokenMatch = npmrcContent.match(/\/\/npm\.pkg\.github\.com\/:_authToken=(.*)/);
        return tokenMatch ? tokenMatch[1] : undefined;
    } catch (error) {
        console.error(chalk.redBright(`✖ Error reading .npmrc file: ${error.message}`));
        return undefined;
    }
}

async function downloadFile(directory, file, accessToken) {
    try {
        const fileResponse = await axios.get(file.download_url, {
            responseType: 'stream',
            headers: {
                Authorization: `token ${accessToken}`
            }
        });
        const filePath = path.join(directory, file.name);
        const fileStream = fs.createWriteStream(filePath);
        fileResponse.data.pipe(fileStream);
        await new Promise((resolve, reject) => {
            fileStream.on('finish', resolve);
            fileStream.on('error', reject);
        });
        console.log(chalk.greenBright(`✔ ${path.relative(process.cwd(), filePath)} downloaded.`));
    } catch (error) {
        console.error(chalk.redBright(`✖ Error downloading ${file.name}: ${error.message}`));
    }
}

async function downloadAndWriteFiles(directory, items, accessToken) {
    try {
        createDirectory(directory);

        for (const item of items) {
            if (item.type === 'dir') {
                const subDirectory = path.join(directory, item.name);

                if (EXCLUDES.includes(item.name)) continue;

                const subItemsResponse = await axios.get(item.url, {
                    headers: {
                        Authorization: `token ${accessToken}`
                    }
                });
                const subItems = subItemsResponse.data;
                await downloadAndWriteFiles(subDirectory, subItems, accessToken);
            } else if (item.type === 'file' && item.download_url) {
                await downloadFile(directory, item, accessToken);
            }
        }
    } catch (error) {
        console.error(chalk.redBright(`✖ Error: ${error.message}`));
    }
}

async function updateCLIFile(cliContent) {
    try {
        const currentCLIContent = fs.readFileSync(__filename, 'utf-8');
        if (currentCLIContent !== cliContent) {
            console.log(chalk.gray('\n'));
            console.log(chalk.gray('Updating dlad-shadcn-cli...'));
            fs.writeFileSync(__filename, cliContent);
            console.log(chalk.yellowBright('dlad-shadcn-cli updated successfully.'));
        } else {
            console.log(chalk.gray('\n'));
            console.log(chalk.greenBright('dlad-shadcn-cli is up to date.'));
        }
    } catch (error) {
        console.error(chalk.redBright(`✖ Error updating dlad-shadcn-cli: ${error.message}`));
    }
}

async function updateCli() {
    const accessToken = getGitHubTokenFromNpmrc();
    console.log(chalk.gray('\n'));
    console.log(chalk.gray('Checking dlad-shadcn-cli updates...'));
    axios.get("https://api.github.com/repos/dineshliyanage0/dlad-shadcn-starter/contents/dlad-shadcn-cli.js?ref=main", {
        headers: {
            Authorization: `token ${accessToken}`
        }
    }).then(async (response) => {
        const cliContent = Buffer.from(response.data.content, 'base64').toString('utf-8');
        await updateCLIFile(cliContent);
        const files = response.data;

    }).catch(error => {
        console.error(chalk.redBright(`✖ Error: ${error.message}`));
    }).finally(() => {
        rl.close();
    });
}

function startCLI() {
    console.log(chalk.yellowBright(' ____  _        _    ____       ____  _   _    _    ____   ____ _   _ '));
    console.log(chalk.yellowBright('|  _ \\| |      / \\  |  _ \\     / ___|| | | |  / \\  |  _ \\ / ___| \\ | |'));
    console.log(chalk.yellowBright('| | | | |     / _ \\ | | | |____\\___ \\| |_| | / _ \\ | | | | |   |  \\| |'));
    console.log(chalk.yellowBright('| |_| | |___ / ___ \\| |_| |_____|__) |  _  |/ ___ \\| |_| | |___| |\\  |'));
    console.log(chalk.yellowBright('|____/|_____/_/   \\_\\____/     |____/|_| |_/_/   \\_\\____/ \\____|_| \\_|'));
    console.log(chalk.greenBright('Version: 1.0.1'));
    console.log(chalk.yellowBright('\n'));

    const accessToken = getGitHubTokenFromNpmrc();

    if (!accessToken) {
        console.log(chalk.bgRed('GitHub token not found in .npmrc.'));
        rl.close();
        return;
    }

    console.log(chalk.greenBright('GitHub token found in .npmrc'));
    console.log(chalk.gray('Initializing component download...'));
    console.log(chalk.yellowBright('\n'));
    axios.get("https://api.github.com/repos/dineshliyanage0/dlad-shadcn-template/contents/src/components?ref=main", {
        headers: {
            Authorization: `token ${accessToken}`
        }
    }).then(async (response) => {
        const files = response.data;
        const baseDirectory = path.join(__dirname, 'src', 'components');
        await downloadAndWriteFiles(baseDirectory, files, accessToken);
        console.log(chalk.gray('\n'));
        console.log(chalk.gray('Components updated successfully...'));
        await updateCli();
    }).catch(error => {
        console.error(chalk.redBright(`✖ Error: ${error.message}`));
    }).finally(() => {
        rl.close();
    });
}

startCLI();

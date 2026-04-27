import fs from 'fs/promises'
import path from 'path'
import type { AppConfig } from './types'

const CONFIG_PATH = path.join(process.cwd(), 'data', 'config.json')

export async function readConfig(): Promise<AppConfig> {
  const raw = await fs.readFile(CONFIG_PATH, 'utf-8')
  return JSON.parse(raw) as AppConfig
}

export async function writeConfig(config: AppConfig): Promise<void> {
  await fs.writeFile(CONFIG_PATH, JSON.stringify(config, null, 2), 'utf-8')
}

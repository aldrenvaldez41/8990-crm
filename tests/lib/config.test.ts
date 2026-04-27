import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { readConfig, writeConfig } from '@/lib/config'
import fs from 'fs'
import path from 'path'

const CONFIG_PATH = path.join(process.cwd(), 'data', 'config.json')
const BACKUP_PATH = CONFIG_PATH + '.bak'

beforeEach(() => {
  if (fs.existsSync(CONFIG_PATH)) {
    fs.copyFileSync(CONFIG_PATH, BACKUP_PATH)
  }
})

afterEach(() => {
  if (fs.existsSync(BACKUP_PATH)) {
    fs.copyFileSync(BACKUP_PATH, CONFIG_PATH)
    fs.unlinkSync(BACKUP_PATH)
  }
})

describe('readConfig', () => {
  it('returns parsed config with all required keys', async () => {
    const config = await readConfig()
    expect(config.agents).toEqual(['Aldren', 'Cherry'])
    expect(config.budgetThreshold).toBe(15000)
    expect(config.projects).toHaveLength(8)
  })
})

describe('writeConfig', () => {
  it('persists changes to config.json', async () => {
    const config = await readConfig()
    config.budgetThreshold = 20000
    await writeConfig(config)
    const updated = await readConfig()
    expect(updated.budgetThreshold).toBe(20000)
  })
})

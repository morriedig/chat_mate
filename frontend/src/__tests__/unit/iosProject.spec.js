import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

// Settings in ios/App/App.xcodeproj that `npx cap sync ios` and the lock screen widget depend on
// (docs/ios.md "Project file").
const IOS_APP = path.resolve(__dirname, '../../../ios/App')
const APP_TARGET_ID = '504EC3031FED79650016851F'

describe('iOS project settings the widget depends on', () => {
  const pbxproj = fs.readFileSync(path.join(IOS_APP, 'App.xcodeproj/project.pbxproj'), 'utf8')

  it('keeps the App target first in targets, which is the one Capacitor edits', () => {
    expect(pbxproj.match(/targets = \(\s*([0-9A-F]{24})/)[1]).toBe(APP_TARGET_ID)
  })

  it('keeps 15.0 as the first IPHONEOS_DEPLOYMENT_TARGET, which cap sync writes into CapApp-SPM/Package.swift', () => {
    expect(pbxproj.match(/IPHONEOS_DEPLOYMENT_TARGET = ([\d.]+);/)[1]).toBe('15.0')
  })

  it('gives the widget extension the bundle ID com.morrie.chatmate.widget', () => {
    const widgetConfigs = pbxproj.split(/\n\t\t[0-9A-F]{24} \/\* (?:Debug|Release) \*\/ = \{/)
      .filter(block => block.includes('INFOPLIST_FILE = ChatMateWidget/Info.plist;'))
    expect(widgetConfigs).toHaveLength(2)
    for (const block of widgetConfigs) {
      expect(block).toContain('PRODUCT_BUNDLE_IDENTIFIER = com.morrie.chatmate.widget;')
    }
  })
})

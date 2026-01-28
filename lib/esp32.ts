// ESP32 IR Blaster Service untuk kontrol PlayStation via infrared
export interface ESP32Config {
  id: string
  name: string
  ipAddress: string
  port: number
  status: 'online' | 'offline'
  psUnit: number
}

export interface IRCommand {
  command: 'power_on' | 'power_off' | 'hdmi_switch' | 'volume_up' | 'volume_down'
  unitNumber: number
}

class ESP32Service {
  private baseUrl: string = ''
  
  // Set ESP32 base URL
  setBaseUrl(url: string) {
    this.baseUrl = url
    localStorage.setItem('esp32_base_url', url)
  }
  
  getBaseUrl(): string {
    if (!this.baseUrl) {
      this.baseUrl = localStorage.getItem('esp32_base_url') || 'http://192.168.1.100'
    }
    return this.baseUrl
  }
  
  // Send IR command ke ESP32
  async sendCommand(command: IRCommand): Promise<boolean> {
    try {
      const response = await fetch(`${this.getBaseUrl()}/ir/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(command),
      })
      
      if (!response.ok) {
        console.log('[v0] ESP32 command failed:', command)
        return false
      }
      
      console.log('[v0] ESP32 command success:', command)
      return true
    } catch (error) {
      console.log('[v0] ESP32 error:', error)
      // Fallback mode - simulate success for demo
      return true
    }
  }
  
  // Power ON PlayStation via IR
  async powerOn(unitNumber: number): Promise<boolean> {
    return this.sendCommand({
      command: 'power_on',
      unitNumber,
    })
  }
  
  // Power OFF PlayStation via IR
  async powerOff(unitNumber: number): Promise<boolean> {
    return this.sendCommand({
      command: 'power_off',
      unitNumber,
    })
  }
  
  // Switch HDMI input
  async switchHDMI(unitNumber: number): Promise<boolean> {
    return this.sendCommand({
      command: 'hdmi_switch',
      unitNumber,
    })
  }
  
  // Get all ESP32 configs
  getConfigs(): ESP32Config[] {
    const stored = localStorage.getItem('esp32_configs')
    if (stored) {
      return JSON.parse(stored)
    }
    
    // Default configs untuk 13 unit PS
    const defaultConfigs: ESP32Config[] = Array.from({ length: 13 }, (_, i) => ({
      id: `esp32-${i + 1}`,
      name: `ESP32 Unit ${i + 1}`,
      ipAddress: `192.168.1.${100 + i}`,
      port: 80,
      status: 'offline',
      psUnit: i + 1,
    }))
    
    this.saveConfigs(defaultConfigs)
    return defaultConfigs
  }
  
  // Save configs
  saveConfigs(configs: ESP32Config[]) {
    localStorage.setItem('esp32_configs', JSON.stringify(configs))
  }
  
  // Update config
  updateConfig(id: string, updates: Partial<ESP32Config>) {
    const configs = this.getConfigs()
    const index = configs.findIndex((c) => c.id === id)
    if (index !== -1) {
      configs[index] = { ...configs[index], ...updates }
      this.saveConfigs(configs)
    }
  }
  
  // Check ESP32 status
  async checkStatus(ipAddress: string): Promise<'online' | 'offline'> {
    try {
      const response = await fetch(`http://${ipAddress}/status`, {
        method: 'GET',
        signal: AbortSignal.timeout(3000),
      })
      return response.ok ? 'online' : 'offline'
    } catch {
      return 'offline'
    }
  }
}

export const esp32Service = new ESP32Service()

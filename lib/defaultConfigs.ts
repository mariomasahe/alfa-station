export function getDefaultESP32Configs() {
  return Array.from({ length: 13 }, (_, i) => ({
    id: `esp32-${i + 1}`,
    unitNumber: i + 1,
    ipAddress: `http://192.168.1.${100 + i}`,
    name: `TV Unit ${i + 1}`,
    irCodes: {
      powerOn: "POWER_ON_CODE",
      powerOff: "POWER_OFF_CODE",
    },
  }))
}

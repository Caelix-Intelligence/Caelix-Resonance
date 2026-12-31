declare global { interface Navigator { bluetooth?: any; } }

// Web Bluetooth API Heart Rate Service for real-time biometric audio sync
export interface HeartRateMonitor {
  deviceName: string;
  heartRate: number;
  isConnected: boolean;
  batteryLevel?: number;
}

class BluetoothHeartRateService {
  private device: any = null;
  private server: any = null;
  private characteristic: any = null;
  private listener: ((hr: number) => void) | null = null;

  public async connect(onHeartRate: (hr: number) => void): Promise<string> {
    this.listener = onHeartRate;

    if (!navigator.bluetooth) {
      throw new Error('Web Bluetooth is niet beschikbaar in deze browser of omgeving. Gebruik Chrome of Edge.');
    }

    try {
      this.device = await navigator.bluetooth.requestDevice({
        filters: [{ services: ['heart_rate'] }]
      });

      if (!this.device.gatt) {
        throw new Error('GATT server niet beschikbaar op geselecteerd apparaat.');
      }

      this.server = await this.device.gatt.connect();
      const service = await this.server.getPrimaryService('heart_rate');
      this.characteristic = await service.getCharacteristic('heart_rate_measurement');

      await this.characteristic.startNotifications();
      this.characteristic.addEventListener('characteristicvaluechanged', (event: any) => {
        const target = event.target;
        if (!target.value) return;
        const hr = this.parseHeartRate(target.value);
        if (this.listener && hr > 0) {
          this.listener(hr);
        }
      });

      return this.device.name || 'Hartslagmeter';
    } catch (error: any) {
      console.warn('Bluetooth connection cancelled or failed:', error);
      if (error?.name === 'SecurityError' || error?.message?.toLowerCase().includes('permissions policy')) {
        throw new Error('PERMISSION_POLICY_IFRAME: Web Bluetooth is door de browser geblokkeerd binnen het ingesloten iFrame preview-venster. Open de app direct in een eigen browsertabblad om te koppelen.');
      }
      if (error?.name === 'NotFoundError') {
        throw new Error('Koppeling geannuleerd (geen apparaat gekozen).');
      }
      throw new Error(error.message || 'Verbinding met hartslagmeter mislukt.');
    }
  }

  private parseHeartRate(value: DataView): number {
    const flags = value.getUint8(0);
    const rate16Bits = flags & 0x1;
    if (rate16Bits) {
      return value.getUint16(1, true);
    } else {
      return value.getUint8(1);
    }
  }

  public disconnect() {
    if (this.device && this.device.gatt?.connected) {
      this.device.gatt.disconnect();
    }
    this.device = null;
    this.server = null;
    this.characteristic = null;
    this.listener = null;
  }

  public isConnected(): boolean {
    return Boolean(this.device && this.device.gatt?.connected);
  }
}

export const bluetoothHeartRateService = new BluetoothHeartRateService();

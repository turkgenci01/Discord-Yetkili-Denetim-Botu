# Yetkili Denetim Bot

Discord.js v14+ ile geliştirilmiş, modern ve profesyonel bir Yetkili Denetim Botusun. Bot çoklu sunucu desteklidir ve yetkililerin performansını denetler, puanlar ve raporlar.

## Özellikler

- **Yetkili Oylama Sistemi**: Üyeler yetkilileri 1-100 arası puanlayabilir
- **Ses Kanalı Takibi**: Yetkililerin ses kanalında geçirdikleri süreyi otomatik takip eder
- **Otomatik Bonus**: Her 1 saat ses kanalında aktif olan yetkili +15 puan kazanır
- **Günlük ve Aylık Raporlar**: Otomatik olarak performans raporları gönderir
- **DM Bildirimleri**: Oy kullanan ve puan alan kullanıcılara bildirim gönderir
- **Çoklu Sunucu Desteği**: Her sunucu bağımsız çalışır
- **JSON Tabanlı Veri**: Veriler güvenli şekilde saklanır

## Kurulum

### 1. Gereksinimler

- Node.js v16 veya üzeri
- Discord Bot Token
- Discord Application Client ID

### 2. Bağımlılıkları Yükleyin

```bash
npm install
```

### 3. Environment Ayarları

`.env` dosyası oluşturun:

```env
DISCORD_TOKEN=your_bot_token_here
CLIENT_ID=your_client_id_here
```

### 4. Slash Komutları Kaydedin

```bash
npm run deploy
```

### 5. Botu Başlatın

```bash
npm start
```

## Komutlar

| Komut | Açıklama | Yetki |
|-------|----------|-------|
| `/yetkili-denetim-kur` | Sistemi kurar ve yapılandırır | Yönetici |
| `/yetkili-rapor-günlük` | Günlük performans raporunu gösterir | Sunucuyu Yönet |
| `/yetkili-rapor-aylık` | Aylık performans raporunu gösterir | Sunucuyu Yönet |
| `/yetkili-terfi-liste` | Puanlara göre terfi sıralamasını gösterir | Herkes |
| `/help` | Yardım menüsünü gösterir | Herkes |

## Sistem Kurulumu

`/yetkili-denetim-kur` komutunu kullanarak sistemi kurun:

**Parametreler:**
- **Yetkili Rol**: Sistemde puanlanacak yetkili rolü
- **Yetkili Oylama Kanalı**: Üyelerin oy vereceği kanal
- **Yetkili Durum Kanalı**: Günlük ve aylık raporların gönderileceği kanal
- **Günlük Puan Kanalı**: Günlük puan tablolarının gönderileceği kanal
- **Ses Aktivite Kanalı**: Ses kanalı aktivitelerinin gösterileceği kanal

## Oylama Sistemi

1. Belirlenen oylama kanalında "Oy Ver" butonuna tıklayın
2. Açılan menüden yetkili seçin
3. Puan (1-100) ve sebep girin
4. Oyunuz kaydedilir ve ilgili taraflara bildirim gönderilir

**Kurallar:**
- Her yetkiliyi günde 1 kez oylayabilirsiniz
- Minimum puan: 1, Maksimum puan: 100
- Oy sebebi en az 10 karakter olmalıdır

## Otomatik İşlemler

- **Günlük 23:00**: Günlük raporlar gönderilir ve günlük istatistikler sıfırlanır
- **Her Ayın 1'i 00:00**: Aylık raporlar gönderilir ve aylık istatistikler sıfırlanır
- **Her 5 Dakikada**: Ses kanalı aktiviteleri kontrol edilir

## Bonus Puan Sistemi

- Her 1 saat ses kanalında aktif olan yetkili **+15 puan** kazanır
- Bonus puanlar otomatik olarak hesaplanır ve eklenir
- DM bildirimi gönderilir

## Proje Yapısı

```
project/
├── bot.js                      # Ana bot dosyası
├── config.js                   # Bot yapılandırması
├── deploy-commands.js          # Slash komut kaydedici
├── commands/                   # Slash komutlar
│   ├── setup.js
│   ├── dailyReport.js
│   ├── monthlyReport.js
│   ├── promotionList.js
│   └── help.js
├── handlers/                   # Event handler'lar
│   ├── buttonHandler.js
│   ├── modalHandler.js
│   └── voiceHandler.js
├── utils/                      # Yardımcı modüller
│   ├── dataManager.js
│   ├── reportManager.js
│   └── scheduler.js
└── data/                       # Sunucu verileri (otomatik oluşturulur)
```

## Lisans

ISC

## Destek

Bot hakkında sorularınız için Discord sunucumuza katılabilirsiniz.

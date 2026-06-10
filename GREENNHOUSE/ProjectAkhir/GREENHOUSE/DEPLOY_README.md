# Deploy Terpisah

Folder ini adalah folder utama untuk tampilan:

```text
tampilan_deploy
```

Folder backend PHP/database tetap terpisah:

```text
sistemiot
```

## Struktur yang Disarankan di Hosting

Upload dua folder berdampingan seperti ini:

```text
public_html/
  tampilan_deploy/
  sistemiot/
```

Buka tampilan dari:

```text
https://domainmu.com/tampilan_deploy/
```

Backend history ada di:

```text
https://domainmu.com/sistemiot/api/add-data.php
https://domainmu.com/sistemiot/api/history-data.php
```

## Jika Lokasi Backend Berbeda

Edit file:

```text
config.js
```

Ubah:

```js
backendBaseUrl: "../sistemiot"
```

menjadi URL backend yang benar, misalnya:

```js
backendBaseUrl: "https://domainmu.com/sistemiot"
```

## Alur Data

Dashboard HTML tetap menerima data MQTT.
Setiap data MQTT masuk, dashboard menyimpan history ke backend PHP.
Halaman `History.html` membaca history dari backend PHP.

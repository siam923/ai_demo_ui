#!/usr/bin/bash
cd /home/ubuntu/askai-fe
pm2 delete askai-fe
pm2 save
sleep 10s
rm -rf node_modules
npm i --force
npm run build
pm2 start npm --name "askai-fe" -- run start
pm2 save
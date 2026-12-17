/app: Contains all the routes, components, and logic for our application.
/app/lib: Contains functions used in our application, such as reusable utility functions and data fetching functions.
/app/ui: Contains all the UI components for your application, such as cards, image container , etc ...


## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.

- To view the QA status
```shell
systemctl status qa-qtickbiz
```

- To stop the QA app server
```shell
- systemctl stop qa-qtickbiz
```

- To start the QA app server
```shell
- systemctl start qa-qtickbiz
```

- To view the QA app server logs:
```shell
journalctl -u qa-qtickbiz.service -n 1000 -f
```

# Open a terminal on your local machine.
## Use SSH to log into your droplet:

```shell
ssh root@your_droplet_ip 
```
- Replace your_droplet_ip with your droplet’s IP address.

```shell
df -h
```
- use this command to display the available and used disk space

```shell
ps aux | awk '{print $6/1024 " MB\t\t" $11}' | sort -n
```
- use this command to display the memory usage of processes running on your system, sorted by how much memory each process is using

```shell
sudo du -h --max-depth=1 /
```
- This command is used to see which directories are taking the most space
- du (disk usage)

---

# To Clear cache in Droplet

```shell
sudo apt-get clean
```
- This command clear package manager cache

```shell
sudo sync
sudo sysctl -w vm.drop_caches=3
```

- This command clear system memory cache
- sync: Ensures that all data in memory is written to disk before clearing the cache.
- vm.drop_caches=3: This command drops pagecache, dentries, and inodes (memory structures)

```shell
sudo rm -rf /var/cache/nginx/*
```

- This command clear cache in Nginx directory 

```shell
npm cache clean --force
```

- This command clear clear npm cache

```shell
sudo truncate -s 0 /var/log/*.log
```
- This command will reduce the size of all .log files in the /var/log directory without deleting them

```shell
df -h
```
- use this command to display the available and used disk space







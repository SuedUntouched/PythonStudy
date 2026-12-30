import asyncio

async def demo_queue():
    q = asyncio.Queue(maxsize = 2) #backpressure
    
    async def producer():
        for i in range(5):
            
            await q.put(i)
            print(f"put {i}, size={q.qsize()}")
            await asyncio.sleep(0.1) #sim acquisition
        await q.put(None) #sentinel
    async def consumer():
        while True:
            try:
                item = await q.get()
                if item is None:
                    print("all was finished")
                    break
                print(f"get {item}")
                await asyncio.sleep(0.2)#sim ingestion
                print(f"finish {item}")
            finally:
                q.task_done()
    await asyncio.gather(producer(), consumer())
    await q.join()
asyncio.run(demo_queue())

            
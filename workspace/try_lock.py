import asyncio

class FakeOpcConnection:
    def __init__(self, endpoint):
        self.endpoint = endpoint
        self.connected = False

    async def connect(self):
        await asyncio.sleep(0.1)
        self.connected = True
        print(f"connect {self.endpoint}")

    async def close(self):
        await asyncio.sleep(0.05)
        self.connected = False
        print("close")

    async def read(self, node_id):
        if not self.connected:
            raise RuntimeError("not connected")
        await asyncio.sleep(0.05)
        return f"value of {node_id}"

    async def __aenter__(self):
        await self.connect()
        return self                  # 这里 return self，as 后面拿到它

    async def __aexit__(self, exc_type, exc, tb):
        await self.close()
        return False                 # False：不吞异常

async def main():
    async with FakeOpcConnection("opc.tcp://127.0.0.1:4840") as conn:
        print(await conn.read("ns=2;i=5"))

asyncio.run(main())
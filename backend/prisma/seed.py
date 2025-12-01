import asyncio
import os
from prisma import Prisma

UPLOAD_DIR = "/app/uploads"
SAMPLE_EMAIL = "bodasaieswar@outlook.com"

# photos in prisma/seed_photos/ will be copied to uploads and added to db for initial seed
PHOTOS = [
    {"filename": "photo1.webp", "title": "Rubin Observatory Operations Phase", "description": "Members of the NSF–DOE Rubin Observatory team gathered on October 25, 2025, to celebrate the formal handover of the observatory from the Construction team to the Operations team. This major milestone marks the beginning of a new era as Rubin begins final preparations for the start of the decade-long Legacy Survey of Space and Time (LSST), due to begin in early 2026. The event recognized effort and collaboration by thousands of people over the past 20+ years that brought Rubin to reality, closing out the observatory’s construction phase and beginning a new era of discovery."},
    {"filename": "photo2.webp", "title": "Rubin’s calibration screen", "description": "Rubin’s calibration screen glows in a composite made from six photos—each lit by a different LED (like royal blue, lime, and deep red). The rings you see? They're machining marks from the precision-shaped reflector that spreads the light evenly across the screen."},
    {"filename": "photo3.webp", "title": "Trifid and Lagoon (Image)", "description": "This image combines 678 separate images taken by NSF–DOE Vera C. Rubin Observatory in just over seven hours of observing time. Combining many images in this way clearly reveals otherwise faint or invisible details, such as the clouds of gas and dust that comprise the Trifid nebula (top) and the Lagoon nebula, which are several thousand light-years away from Earth. More information about this image is available on RubinObservatory.org"},
]

async def main():
    db = Prisma()
    await db.connect()

    # add bodasaieswar@outlook.com email
    if not await db.whitelistedemail.find_first(where={"email": SAMPLE_EMAIL}):
        await db.whitelistedemail.create(data={"email": SAMPLE_EMAIL})

    if await db.photo.count() > 0:
        await db.disconnect()
        return

    os.makedirs(UPLOAD_DIR, exist_ok=True)
    seed_dir = os.path.dirname(__file__) + "/seed_photos"

    for p in PHOTOS:
        src = f"{seed_dir}/{p['filename']}"
        if not os.path.exists(src):
            continue

        # copy to uploads
        import shutil
        dest = f"{UPLOAD_DIR}/{p['filename']}"
        shutil.copy(src, dest)

        await db.photo.create(data={
            "title": p["title"],
            "description": p["description"],
            "filename": p["filename"],
            "uploadedBy": SAMPLE_EMAIL,
        })
        print(f"Added: {p['title']}")

    await db.disconnect()

if __name__ == "__main__":
    asyncio.run(main())

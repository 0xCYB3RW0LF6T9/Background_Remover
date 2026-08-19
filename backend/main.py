from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import Response
from fastapi.middleware.cors import CORSMiddleware

from rembg import remove, new_session

import io


# =====================================================
# 0xCYB3Rw0LF
# Background Removal API
# =====================================================


app = FastAPI(
    title="0xCYB3Rw0LF",
    description="AI Background Removal API",
    version="1.0.0"
)


# =====================================================
# CORS
# =====================================================

app.add_middleware(
    CORSMiddleware,

    allow_origins=[
        "*"
    ],

    allow_credentials=True,

    allow_methods=[
        "*"
    ],

    allow_headers=[
        "*"
    ]
)


# =====================================================
# LOAD MODEL ONCE
# =====================================================

print("Loading rembg model...")

session = new_session(
    "u2net"
)

print("rembg model loaded successfully.")


# =====================================================
# HEALTH CHECK
# =====================================================

@app.get("/")
async def root():

    return {
        "status": "online",
        "service": "0xCYB3Rw0LF",
        "message": "Background removal API is running."
    }


# =====================================================
# REMOVE BACKGROUND
# =====================================================

@app.post("/remove-background")
async def remove_background(
    file: UploadFile = File(...)
):

    # ---------------------------------------------
    # Validate file
    # ---------------------------------------------

    if not file.content_type:
        raise HTTPException(
            status_code=400,
            detail="Invalid file."
        )


    if not file.content_type.startswith("image/"):

        raise HTTPException(
            status_code=400,
            detail="Only image files are allowed."
        )


    # ---------------------------------------------
    # Read uploaded image
    # ---------------------------------------------

    input_data = await file.read()


    if not input_data:

        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty."
        )


    # ---------------------------------------------
    # Remove background
    # ---------------------------------------------

    try:

        output_data = remove(
            input_data,
            session=session
        )

    except Exception as error:

        print(
            "Background removal error:",
            error
        )

        raise HTTPException(
            status_code=500,
            detail="Background removal failed."
        )


    # ---------------------------------------------
    # Return transparent PNG
    # ---------------------------------------------

    return Response(

        content=output_data,

        media_type="image/png",

        headers={
            "Content-Disposition":
                'attachment; filename="0xCYB3Rw0LF-no-bg.png"'
        }

    )

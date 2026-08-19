/* =====================================================
   0xCYB3Rw0LF
   AI BACKGROUND REMOVER
===================================================== */


/* =====================================================
   API
===================================================== */

const API_URL =
    "http://127.0.0.1:8000";


/* =====================================================
   ELEMENTS
===================================================== */

const fileInput =
    document.getElementById("fileInput");

const uploadBox =
    document.getElementById("uploadBox");

const resultsSection =
    document.getElementById("resultsSection");

const imageGrid =
    document.getElementById("imageGrid");


/* =====================================================
   DATA
===================================================== */

let uploadedImages = [];


/* =====================================================
   OPEN FILE PICKER
===================================================== */

function openFilePicker() {

    fileInput.click();

}


/* =====================================================
   FILE INPUT
===================================================== */

fileInput.addEventListener(
    "change",
    function () {

        const files =
            Array.from(this.files);

        handleFiles(files);

    }
);


/* =====================================================
   DRAG OVER
===================================================== */

uploadBox.addEventListener(
    "dragover",
    function (event) {

        event.preventDefault();

        uploadBox.classList.add(
            "dragover"
        );

    }
);


/* =====================================================
   DRAG LEAVE
===================================================== */

uploadBox.addEventListener(
    "dragleave",
    function () {

        uploadBox.classList.remove(
            "dragover"
        );

    }
);


/* =====================================================
   DROP
===================================================== */

uploadBox.addEventListener(
    "drop",
    function (event) {

        event.preventDefault();

        uploadBox.classList.remove(
            "dragover"
        );


        const files =
            Array.from(
                event.dataTransfer.files
            );


        handleFiles(files);

    }
);


/* =====================================================
   HANDLE FILES
===================================================== */

function handleFiles(files) {

    const imageFiles =
        files.filter(
            file =>
                file.type.startsWith(
                    "image/"
                )
        );


    if (
        imageFiles.length === 0
    ) {

        alert(
            "Please upload an image."
        );

        return;

    }


    imageFiles.forEach(
        file => {

            const imageObject = {

                file: file,

                originalUrl:
                    URL.createObjectURL(
                        file
                    ),

                processedUrl: null,

                card: null,

                preview: null,

                status: null,

                downloadButton: null

            };


            uploadedImages.push(
                imageObject
            );


            createImageCard(
                imageObject
            );


            /*
                Start AI processing
            */

            processImage(
                imageObject
            );

        }
    );


    resultsSection.style.display =
        "block";


    setTimeout(() => {

        resultsSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    }, 100);

}


/* =====================================================
   CREATE CARD
===================================================== */

function createImageCard(
    imageObject
) {

    const card =
        document.createElement(
            "div"
        );

    card.className =
        "image-card";


    imageObject.card =
        card;


    /* ---------------------------------------------
       Preview
    --------------------------------------------- */

    const preview =
        document.createElement(
            "div"
        );

    preview.className =
        "image-preview";


    const img =
        document.createElement(
            "img"
        );


    img.src =
        imageObject.originalUrl;


    img.alt =
        "Uploaded image";


    imageObject.preview =
        img;


    preview.appendChild(
        img
    );


    /* ---------------------------------------------
       Info
    --------------------------------------------- */

    const info =
        document.createElement(
            "div"
        );

    info.className =
        "card-info";


    /* Filename */

    const filename =
        document.createElement(
            "div"
        );

    filename.className =
        "filename";


    filename.textContent =
        imageObject.file.name;


    /* Status */

    const status =
        document.createElement(
            "div"
        );

    status.className =
        "processing";


    status.textContent =
        "● Processing...";


    imageObject.status =
        status;


    /* Download */

    const downloadButton =
        document.createElement(
            "button"
        );


    downloadButton.className =
        "download-button";


    downloadButton.textContent =
        "Download PNG";


    downloadButton.style.display =
        "none";


    imageObject.downloadButton =
        downloadButton;


    downloadButton.addEventListener(
        "click",
        function () {

            downloadImage(
                imageObject
            );

        }
    );


    /* Add */

    info.appendChild(
        filename
    );

    info.appendChild(
        status
    );

    info.appendChild(
        downloadButton
    );


    card.appendChild(
        preview
    );

    card.appendChild(
        info
    );


    imageGrid.appendChild(
        card
    );

}


/* =====================================================
   PROCESS IMAGE
===================================================== */

async function processImage(
    imageObject
) {

    try {

        imageObject.status.textContent =
            "● Uploading...";


        /* -----------------------------------------
           Create FormData
        ----------------------------------------- */

        const formData =
            new FormData();


        formData.append(
            "file",
            imageObject.file
        );


        /* -----------------------------------------
           Send image to Python
        ----------------------------------------- */

        imageObject.status.textContent =
            "● Removing background...";


        const response =
            await fetch(
                `${API_URL}/remove-background`,
                {
                    method: "POST",
                    body: formData
                }
            );


        /* -----------------------------------------
           Check response
        ----------------------------------------- */

        if (!response.ok) {

            let message =
                "Background removal failed.";

            try {

                const error =
                    await response.json();

                message =
                    error.detail ||
                    message;

            } catch {

                // Ignore JSON parsing error

            }


            throw new Error(
                message
            );

        }


        /* -----------------------------------------
           Receive PNG
        ----------------------------------------- */

        const blob =
            await response.blob();


        /* -----------------------------------------
           Create browser URL
        ----------------------------------------- */

        const processedUrl =
            URL.createObjectURL(
                blob
            );


        imageObject.processedUrl =
            processedUrl;


        /* -----------------------------------------
           Update preview
        ----------------------------------------- */

        imageObject.preview.src =
            processedUrl;


        /* -----------------------------------------
           Update status
        ----------------------------------------- */

        imageObject.status.textContent =
            "● Background Removed";


        imageObject.status.style.color =
            "#b343ff";


        /* -----------------------------------------
           Enable download
        ----------------------------------------- */

        imageObject.downloadButton.style.display =
            "block";


    } catch (error) {

        console.error(
            "Processing error:",
            error
        );


        imageObject.status.textContent =
            "● Error: " +
            error.message;


        imageObject.status.style.color =
            "#ff4d8d";

    }

}


/* =====================================================
   DOWNLOAD IMAGE
===================================================== */

function downloadImage(
    imageObject
) {

    if (
        !imageObject.processedUrl
    ) {

        alert(
            "Image is still processing."
        );

        return;

    }


    const link =
        document.createElement(
            "a"
        );


    link.href =
        imageObject.processedUrl;


    const originalName =
        imageObject.file.name
            .replace(
                /\.[^/.]+$/,
                ""
            );


    link.download =
        "0xCYB3Rw0LF-" +
        originalName +
        "-no-bg.png";


    document.body.appendChild(
        link
    );


    link.click();


    document.body.removeChild(
        link
    );

}


/* =====================================================
   CLEAR ALL
===================================================== */

function clearImages() {

    uploadedImages.forEach(
        image => {

            URL.revokeObjectURL(
                image.originalUrl
            );


            if (
                image.processedUrl
            ) {

                URL.revokeObjectURL(
                    image.processedUrl
                );

            }

        }
    );


    uploadedImages = [];


    imageGrid.innerHTML =
        "";


    resultsSection.style.display =
        "none";


    fileInput.value =
        "";

}


/* =====================================================
   DOWNLOAD ALL
===================================================== */

function downloadAll() {

    const processedImages =
        uploadedImages.filter(
            image =>
                image.processedUrl
        );


    if (
        processedImages.length === 0
    ) {

        alert(
            "No processed images available."
        );

        return;

    }


    processedImages.forEach(
        image => {

            downloadImage(
                image
            );

        }
    );

}

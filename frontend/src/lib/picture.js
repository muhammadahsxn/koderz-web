// Prepares a profile picture before it is uploaded

const SIZE = 400; // the finished picture is 400 x 400 pixels

// Cuts the middle square out of any picture and makes it a small JPEG file.
// This also removes hidden data, such as the place where a photo was taken
export async function preparePicture(file) {
    let image;
    try {
        image = await createImageBitmap(file); // the browser opens the file as a picture
    } catch {
        throw new Error("This file can't be opened as a picture. Try a JPG or PNG.");
    }

    // A canvas is an empty drawing board that we can draw on with code
    const canvas = document.createElement("canvas");
    canvas.width = SIZE;
    canvas.height = SIZE;
    const pen = canvas.getContext("2d");
    pen.fillStyle = "#ffffff"; // white, for pictures with see-through parts
    pen.fillRect(0, 0, SIZE, SIZE);
    pen.imageSmoothingQuality = "high";

    // Take the biggest square from the middle and draw it on the whole canvas
    const side = Math.min(image.width, image.height);
    pen.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, SIZE, SIZE);
    image.close(); // free the memory

    // Turn the drawing into a JPEG file. toBlob uses a callback, so we wrap it in a Promise
    const picture = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", 0.88));
    if (!picture) throw new Error("This picture could not be prepared. Try another one.");
    return picture;
}

Learning Spiral AI – multi-page site
===================================
Open index.html (home). services.html lists all services; services/<name>.html is one page per service.

HEADER / FOOTER (shared)
  assets/js/header.js  -> edit menu links / header look here: changes on ALL pages.
  assets/js/footer.js  -> edit footer here: changes on ALL pages.
  Every page loads them with <script src=".../header.js"> and <script src=".../footer.js">.

OTHER FILES
  assets/css/site.css  -> styles for services pages
  assets/js/demo.js    -> all mouse demos (bounding box, polygon, keypoint, ...)
  assets/images/       -> real photos used in demos and cards

IMAGE CREDITS / LICENSES
  bus.jpg, zidane.jpg : ultralytics/yolov5 sample images (github.com/ultralytics/yolov5)
  messi5, fruits, building, stuff, aero1, basketball1, smarties : OpenCV sample data (github.com/opencv/opencv)
  dog.jpg : PyTorch Hub sample image
  These are open-source sample/test images. Before launching a commercial site, replace them with your own
  or properly licensed photos (keep the file names, or update the names in assets/js/demo.js / the HTML).

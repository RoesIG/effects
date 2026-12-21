/* Set data-cover-src on each book to the corresponding local PNG/WebP. Empty = original cover. */
(()=>{
'use strict';
for(const book of document.querySelectorAll('.fx-museum-book[data-cover-src]')){
 const path=book.dataset.coverSrc.trim();if(!path)continue;
 const img=new Image();img.alt='';img.className='fx-book-cover-art';img.decoding='async';
 img.onload=()=>{book.append(img);book.classList.add('has-custom-cover');};
 img.onerror=()=>{img.remove();book.classList.remove('has-custom-cover');};
 img.src=path;
}
})();

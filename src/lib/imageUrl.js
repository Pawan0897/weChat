const API = "https://instagram-aq9p.onrender.com";

export function imgUrl(url) {
    if (!url) return url;
    return url.replace(/^https?:\/\/localhost:\d+/, API);
}
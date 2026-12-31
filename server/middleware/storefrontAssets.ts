import express, { type RequestHandler } from "express";
import { notFoundHandler } from "./errorHandler";

// Keep page routes and API calls on the normal session and CSRF path. A grid
// of public images or model files must not open a database session per file.
const assetPath = /^\/(?:assets|atelier|brand|editorial|fonts|heroes|ornaments|photos|sets|textures|vendor)\/.+\.[\w-]+$/;

export function storefrontAssets(root: string): RequestHandler {
  const serve = express.static(root, { index: false, redirect: false });
  return (req, res, next) => {
    if ((req.method !== "GET" && req.method !== "HEAD") || !assetPath.test(req.path)) return next();
    serve(req, res, error => {
      if (error) return next(error);
      // Older open tabs may request a retired catalogue image.
      notFoundHandler(req, res);
    });
  };
}

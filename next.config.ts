import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Las imágenes subidas desde el ordenador viajan dentro del formulario.
      // Por defecto el límite es 1 MB; la API admite hasta 8 MB por envío.
      bodySizeLimit: "10mb",
    },
  },
};

export default nextConfig;

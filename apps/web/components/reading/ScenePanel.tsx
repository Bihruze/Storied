import Image from "next/image";

export interface SceneInfo {
  caption: string;
  imageSrc: string;
}

export function ScenePanel({ scene }: { scene: SceneInfo }) {
  return (
    <div className="space-y-3">
      <h3 className="font-ui-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
        Atmosphere
      </h3>
      <div className="group relative aspect-video overflow-hidden rounded-lg border border-outline-variant">
        <Image
          src={scene.imageSrc}
          alt={scene.caption}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-110"
          sizes="320px"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-on-background/60 to-transparent" />
        <p className="absolute bottom-3 left-3 font-ui-label text-caption font-medium text-white">
          {scene.caption}
        </p>
      </div>
    </div>
  );
}

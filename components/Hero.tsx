import Image from "next/image";
import Link from "next/link";
import { contactHref } from "@/lib/inquiry";
import { site } from "@/data/site";

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-identity">
        <Image
          src={site.image}
          alt="Portrait of Muhammad Taha"
          width={168}
          height={168}
          sizes="(max-width: 480px) 112px, 168px"
          preload
          className="portrait"
        />
        <div>
          <p className="eyebrow">Muhammad Taha / BoltTaha</p>
          <p className="hero-role text-ink-soft">{site.role}</p>
        </div>
      </div>
      <h1>
        I build video intelligence
        <br />
        and computer vision systems <em>for real-world footage.</em>
      </h1>
      <p className="hero-description">
        I help teams find important moments in hours of footage and turn them
        into clips, alerts, and evidence people can review.
      </p>
      <div className="flex flex-wrap gap-3 mt-6">
        <Link
          className="button solid"
          href={contactHref()}
          prefetch={false}
          data-analytics-action="project_inquiry"
        >
          Discuss your project
        </Link>
        <Link className="button" href="/projects" prefetch={false}>
          Explore the work →
        </Link>
        <a
          className="text-link secondary self-center px-2 py-3"
          href="/resume.pdf"
        >
          View resume
        </a>
      </div>
      <p className="text-ink-soft max-w-[620px] mt-6">
        My work includes a paid basketball highlight-detection system, an ONNX
        road-perception pipeline benchmarked on Raspberry Pi 4B, and BoardLens
        for explainable PCB anomaly inspection. I build with Python, OpenCV,
        PyTorch, YOLO, ONNX Runtime, FastAPI, and edge hardware.
      </p>
      <p className="text-ink-soft max-w-[720px] mt-6 text-sm">
        Start with the{" "}
        <Link
          className="text-link"
          href="/client-work/basketball-clip-finder"
          prefetch={false}
        >
          basketball video analytics case study
        </Link>
        , the{" "}
        <Link
          className="text-link"
          href="/projects/autonomous-driving-edge-perception"
          prefetch={false}
        >
          Raspberry Pi edge-perception benchmark
        </Link>
        , or the{" "}
        <Link
          className="text-link"
          href="/projects/boardlens-pcb-aoi"
          prefetch={false}
        >
          PCB anomaly-inspection system
        </Link>
        .
      </p>
    </section>
  );
}

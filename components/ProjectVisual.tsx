import Image from "next/image";
import { sourceUrl } from "@/data/projects";
export default function ProjectVisual({ slug }: { slug: string }) {
  if (slug === "safesight-ppe-monitoring") {
    const auditVideos = [
      {
        src: "/projects/safesight/safesight-ppe-audit-01.mp4",
        poster: "/projects/safesight/safesight-ppe-audit-01-poster.webp",
        title: "Fixed-site PPE audit",
        caption:
          "Worker-level helmet and vest status on construction footage. The overlay includes visible-worker and confirmed-violation counts.",
      },
      {
        src: "/projects/safesight/safesight-ppe-audit-02.mp4",
        poster: "/projects/safesight/safesight-ppe-audit-02-poster.webp",
        title: "Distant-worker evaluation",
        caption:
          "A harder view with smaller workers, occlusion, structural clutter, and long camera distance.",
      },
      {
        src: "/projects/safesight/safesight-ppe-audit-03.mp4",
        poster: "/projects/safesight/safesight-ppe-audit-03-poster.webp",
        title: "Crowded construction audit",
        caption:
          "Multiple workers with present or uncertain PPE evidence. Uncertain observations remain distinct from confirmed violations.",
      },
    ];

    return (
      <section aria-labelledby="project-evidence" className="example-note">
        <p className="eyebrow">Current system evidence</p>
        <h2 id="project-evidence">
          From camera streams to reviewable safety events.
        </h2>
        <p>
          SafeSight is an active personal computer-vision project, not a
          certified safety product. The first video shows the current
          multi-camera workflow concept. The three audit videos below are real
          annotated outputs from the present detection, tracking, and
          worker-level PPE pipeline.
        </p>
        <figure className="mt-6">
          <video
            className="w-full h-auto rounded-lg border border-line bg-ink"
            controls
            playsInline
            preload="none"
            poster="/projects/safesight/safesight-multi-camera-poster.webp"
            data-analytics-demo="safety_demo"
            style={{ aspectRatio: "1352/720" }}
            aria-label="SafeSight multi-camera industrial safety monitoring demonstration"
          >
            <source
              src="/projects/safesight/safesight-multi-camera-demo.mp4"
              type="video/mp4"
            />
            Your browser does not support the embedded demonstration video.
          </video>
          <figcaption className="font-mono text-xs text-ink-soft mt-3">
            Multi-camera workflow demonstration · annotated safety states,
            monitored zones, event confirmation, and operator-facing evidence
          </figcaption>
        </figure>

        <dl className="grid grid-cols-4 max-[850px]:grid-cols-2 max-[520px]:grid-cols-1 gap-4 mt-7">
          <div>
            <dt className="font-mono text-xs uppercase text-clay-deep">
              Temporal rule
            </dt>
            <dd className="font-serif text-2xl mt-1">2 seconds</dd>
          </div>
          <div>
            <dt className="font-mono text-xs uppercase text-clay-deep">
              Decision states
            </dt>
            <dd className="font-serif text-2xl mt-1">3 states</dd>
          </div>
          <div>
            <dt className="font-mono text-xs uppercase text-clay-deep">
              CPU INT8 pipeline
            </dt>
            <dd className="font-serif text-2xl mt-1">53.9 FPS</dd>
          </div>
          <div>
            <dt className="font-mono text-xs uppercase text-clay-deep">
              Track fragmentation
            </dt>
            <dd className="font-serif text-2xl mt-1">28 → 16</dd>
          </div>
        </dl>
        <p className="mt-5 font-mono text-xs text-ink-mute">
          Measurements come from separate documented laptop experiments. They
          are not Raspberry Pi results or claims of deployment readiness.
        </p>

        <div className="border-t border-line mt-8 pt-7">
          <p className="eyebrow">Annotated pipeline outputs</p>
          <h3 className="font-serif text-2xl mt-2">
            Three representative construction scenes.
          </h3>
          <div className="grid grid-cols-2 max-[700px]:grid-cols-1 gap-6 mt-6">
            {auditVideos.map((video) => (
              <figure key={video.src}>
                <video
                  controls
                  playsInline
                  preload="none"
                  poster={video.poster}
                  className="w-full h-auto aspect-video rounded-lg border border-line bg-ink"
                  data-analytics-demo="safety_demo"
                  aria-label={video.title}
                >
                  <source src={video.src} type="video/mp4" />
                  Your browser does not support the embedded demonstration
                  video.
                </video>
                <figcaption className="mt-3">
                  <span className="block font-medium text-ink">
                    {video.title}
                  </span>
                  <span className="block font-mono text-xs text-ink-soft mt-1">
                    {video.caption}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-6 rounded-lg border border-line bg-bg/50 p-4 text-sm text-ink-soft">
            <strong className="text-ink">Evidence note.</strong> These are
            demonstration outputs on evaluation footage. They show current
            behavior and failure conditions; they do not establish performance
            on a customer site.
          </p>
        </div>
      </section>
    );
  }

  if (slug === "boardlens-pcb-aoi") {
    return (
      <section aria-labelledby="project-evidence" className="example-note">
        <p className="eyebrow">Verified visual evidence</p>
        <h2 id="project-evidence">
          Dataset labels and model evidence, kept separate.
        </h2>
        <p>
          The primary visual shows genuine VisA PCB anomaly samples alongside
          their dataset-provided binary masks and overlays. These white mask
          pixels are ground-truth labels used for evaluation; they are not
          predictions produced by BoardLens.
        </p>
        <figure className="mt-6">
          <Image
            src="/projects/boardlens/boardlens-pcb-aoi.png"
            alt="VisA PCB1, PCB2, and PCB3 anomaly images shown beside dataset ground-truth masks and defect overlays"
            width={1836}
            height={1770}
            sizes="(max-width: 900px) 92vw, 880px"
            className="rounded-lg w-full h-auto border border-line"
          />
          <figcaption className="font-mono text-xs text-ink-soft mt-3">
            VisA dataset evidence: source anomalies, binary ground-truth masks,
            and label overlays. The masks are supplied annotations, not model
            output.
          </figcaption>
        </figure>
        <div className="border-t border-line mt-8 pt-7">
          <p className="eyebrow">Model heatmap versus ground truth</p>
          <p>
            In the PCB1 row below, the orange model heatmap is generated by the
            fitted PatchCore baseline. The black-and-white ground-truth mask is
            the independent VisA label. PCB2 and PCB3 are included only as
            dataset evidence because their product-specific models have not been
            fitted.
          </p>
          <figure className="mt-6">
            <Image
              src="/projects/boardlens/boardlens-pcb-evidence.png"
              alt="PCB1 original image, PatchCore model heatmap, and VisA ground-truth mask, followed by unfitted PCB2 and PCB3 dataset examples"
              width={1122}
              height={1402}
              sizes="(max-width: 900px) 92vw, 760px"
              className="rounded-lg w-full h-auto border border-line"
            />
            <figcaption className="font-mono text-xs text-ink-soft mt-3">
              PCB1: model-generated PatchCore heatmap compared with the dataset
              ground-truth mask. PCB2–PCB3: dataset images and masks only.
            </figcaption>
          </figure>
        </div>
      </section>
    );
  }
  if (slug === "autonomous-driving-edge-perception") {
    return (
      <section aria-labelledby="project-evidence" className="example-note">
        <p className="eyebrow">Raspberry Pi deployment update</p>
        <h2 id="project-evidence">
          The same perception pipeline, measured on edge hardware.
        </h2>
        <p>
          I deployed the pipeline to a Raspberry Pi 4B using ONNX Runtime CPU
          inference. This silent video is the actual annotated output from a
          public Udacity road clip: vehicle detections, persistent track IDs,
          lane and drivable-area estimation, and the on-device performance HUD.
        </p>
        <figure className="mt-6">
          <video
            className="w-full h-auto rounded-lg border border-line bg-ink"
            controls
            playsInline
            preload="none"
            poster="/projects/autonomous-driving/raspberry-pi-benchmark-poster.webp"
            data-analytics-demo="road_demo"
            style={{ aspectRatio: "16/9" }}
            aria-label="Road-perception pipeline benchmarked on a Raspberry Pi 4B"
          >
            <source
              src="/projects/autonomous-driving/raspberry-pi-benchmark.mp4"
              type="video/mp4"
            />
            Your browser does not support the embedded demonstration video.
          </video>
          <figcaption className="font-mono text-xs text-ink-soft mt-3">
            8.84-second H.264 output · 221 frames · 25 FPS playback · public
            road footage · processed on Raspberry Pi 4B · no audio
          </figcaption>
        </figure>
        <dl className="grid grid-cols-4 max-[850px]:grid-cols-2 max-[520px]:grid-cols-1 gap-4 mt-7">
          <div>
            <dt className="font-mono text-xs uppercase text-clay-deep">
              FP32 processing
            </dt>
            <dd className="font-serif text-2xl mt-1">~2.0 FPS</dd>
          </div>
          <div>
            <dt className="font-mono text-xs uppercase text-clay-deep">
              Detector inference
            </dt>
            <dd className="font-serif text-2xl mt-1">~458 ms</dd>
          </div>
          <div>
            <dt className="font-mono text-xs uppercase text-clay-deep">
              Dynamic INT8
            </dt>
            <dd className="font-serif text-2xl mt-1">~1.8 FPS</dd>
          </div>
          <div>
            <dt className="font-mono text-xs uppercase text-clay-deep">
              Load temperature
            </dt>
            <dd className="font-serif text-2xl mt-1">38.9°C</dd>
          </div>
        </dl>
        <p className="mt-6 rounded-lg border border-line bg-bg/50 p-4 text-sm text-ink-soft">
          <strong className="text-ink">
            Playback and processing are different.
          </strong>{" "}
          The completed file plays at the source rate of 25 FPS, so motion looks
          smooth. The ~2.0 FPS figure is the Raspberry Pi&apos;s offline
          processing throughput: it handled about two source frames each second
          and needed roughly 110 seconds to process this 221-frame, 8.84-second
          clip. This result is not a real-time camera-throughput claim.
        </p>
        <div className="border-t border-line mt-7 pt-6">
          <p className="font-mono text-xs uppercase tracking-[0.06em] text-clay-deep">
            Benchmark finding
          </p>
          <p className="mt-3">
            Dynamic INT8 made the model smaller but did not make this tested
            runtime faster. The next experiments therefore profile input size,
            thread settings, and ARM-oriented runtimes before introducing a
            Hailo or Coral accelerator. Quantization is treated as a measured
            hardware-and-runtime decision, not an automatic speed claim.
          </p>
          <p className="font-mono text-xs text-ink-mute mt-4">
            The earlier development baseline remains separate: 9.42–9.58 FPS and
            91.63–92.30 ms mean detector inference on a constrained
            one-logical-CPU x86 environment.
          </p>
        </div>
      </section>
    );
  }
  if (slug === "local-document-deid") {
    return (
      <section aria-labelledby="project-evidence" className="example-note">
        <p className="eyebrow">Review workflow</p>
        <h2 id="project-evidence">Local review before approved export.</h2>
        <p>
          The demo pack uses synthetic files to show the privacy workflow: local
          upload, extracted source text, human review, manual correction, and
          approved DOCX export. These screenshots do not contain client data.
        </p>
        <div className="grid grid-cols-2 max-[600px]:grid-cols-1 gap-5 mt-6">
          {[
            {
              src: "local-application.png",
              alt: "Local De-ID application running in a browser",
              caption: "Local application",
            },
            {
              src: "extracted-source.png",
              alt: "Extracted source text preview for review",
              caption: "Extracted source",
            },
            {
              src: "human-review.png",
              alt: "Human review screen with redaction decisions",
              caption: "Human review",
            },
            {
              src: "approved-export.png",
              alt: "Approved export screen after review attestation",
              caption: "Approved export",
            },
          ].map((item) => (
            <figure key={item.src}>
              <Image
                src={`/projects/local-deid/${item.src}`}
                alt={item.alt}
                width={624}
                height={544}
                sizes="(max-width:600px) 85vw, 420px"
                className="rounded-lg w-full h-auto border border-line"
              />
              <figcaption className="font-mono text-xs text-ink-soft mt-3">
                {item.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    );
  }
  if (slug !== "automated-color-grading") return null;
  return (
    <section aria-labelledby="project-evidence" className="example-note">
      <p className="eyebrow">From the repository</p>
      <h2 id="project-evidence">A real color-transfer example.</h2>
      <p>
        The committed example transfers a warmer reference look to an overcast
        city scene. These images are resized copies of the original target and
        saved output.
      </p>
      <div className="grid grid-cols-2 max-[600px]:grid-cols-1 gap-5 mt-6">
        {[
          {
            src: "color-target.webp",
            alt: "Original city street with cool gray tones and an overcast sky",
            caption: "Original target",
          },
          {
            src: "color-output.webp",
            alt: "The same city street after color transfer, with warm amber tones",
            caption: "Processed output",
          },
        ].map((item) => (
          <figure key={item.src}>
            <Image
              src={`/projects/${item.src}`}
              alt={item.alt}
              width={960}
              height={640}
              sizes="(max-width:600px) 85vw, 420px"
              className="rounded-lg w-full h-auto"
            />
            <figcaption className="font-mono text-xs text-ink-soft mt-3">
              {item.caption}
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="flex flex-wrap gap-5 mt-6">
        <a
          className="text-link"
          href={sourceUrl("automated-color-grading", "reference_sunset.jpg")}
        >
          Reference image ↗
        </a>
        <a
          className="text-link"
          href={sourceUrl("automated-color-grading", "target_city.jpg")}
        >
          Original target source ↗
        </a>
        <a
          className="text-link"
          href={sourceUrl(
            "automated-color-grading",
            "output/processed_target_city.jpg",
          )}
        >
          Processed output source ↗
        </a>
      </div>
    </section>
  );
}

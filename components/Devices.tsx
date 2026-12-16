import Image, { type StaticImageData } from "next/image";

/*
  Device frames ported from the NimbleDesk marketing site (marketing/app/components/Devices.tsx).
  Every bezel, corner and shadow is a fraction of the device's own width, so a frame keeps its
  proportions at any size. Styles are under "Device frames" in globals.css.
*/

type ScreenProps = {
  src: StaticImageData;
  alt: string;
  sizes: string;
  ratio?: string;
  children?: React.ReactNode;
};

function Screen({ src, alt, sizes, ratio, children }: ScreenProps) {
  return (
    <div className="device-bezel">
      <div className="device-screen" style={ratio ? { aspectRatio: ratio } : undefined}>
        <Image src={src} alt={alt} sizes={sizes} />
        {children}
      </div>
    </div>
  );
}

export function Monitor(props: ScreenProps) {
  return (
    <div className="device">
      <div className="monitor">
        <Screen {...props} />
      </div>
      <div className="monitor-stand" />
      <div className="monitor-foot" />
    </div>
  );
}

export function PhoneLandscape(props: ScreenProps) {
  return (
    <div className="device">
      <div className="phone-l">
        <i className="phone-l-btn" style={{ left: "29%", width: "11.5%", top: 0 }} />
        <i className="phone-l-btn" style={{ left: "20%", width: "4%", bottom: 0 }} />
        <i className="phone-l-btn" style={{ left: "27.5%", width: "7%", bottom: 0 }} />
        <i className="phone-l-btn" style={{ left: "36.5%", width: "7%", bottom: 0 }} />
        <Screen {...props}>
          {props.children}
          <div className="phone-l-island" />
        </Screen>
      </div>
    </div>
  );
}

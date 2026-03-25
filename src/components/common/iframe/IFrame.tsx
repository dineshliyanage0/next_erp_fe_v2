import { useRef } from "react";

interface IIFrameProps {
    src: string;
    type?: 'report' | 'new_entry'
}

const IFrame: React.FC<IIFrameProps> = ({
    src,
    type = 'report'
}) => {

    const iframeRef = useRef(null);

    const handleLoad = () => {
        const iframe: any = iframeRef.current;

        if (iframe) 
            iframe.contentWindow.postMessage({ action: type, divId: 'div-to-hide' }, '*');
    };

    return (
        <iframe onLoad={handleLoad} ref={iframeRef} src={src} className="w-full h-[calc(100vh-146px)] rounded-md" />
    );
};

export default IFrame;
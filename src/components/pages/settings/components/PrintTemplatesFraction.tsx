import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const PrintTemplatesFraction = () => {

    return (
        <div className="space-y-6">
            <div className="pb-4">
                <h3 className="text-lg font-medium">Print Templates</h3>
                <p className="text-sm text-muted-foreground">
                    You can efficiently manage your print templates here. <br />
                    Download existing templates or upload new ones with ease using the options provided below.
                </p>
            </div>

            <Link to={'/app/print-templates'} > <Button size={"sm"} type="submit">Update Print Templates</Button> </Link>
        </div>
    );
};

export default PrintTemplatesFraction;
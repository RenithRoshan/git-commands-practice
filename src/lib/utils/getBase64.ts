import { BizMediaProps } from "@/types/BizMediaProps";
import { getPlaiceholder } from "plaiceholder";



export const getBase64 = async (imageUrl: string) =>{
    try {
        const result = await fetch(imageUrl);

        if (!result.ok) {

            throw new Error(`Failed to fetch image : ${result.status}  ${result.statusText}`);
        }
        const buffer = await result.arrayBuffer();
        const { base64 } = await getPlaiceholder(Buffer.from(buffer));

        return base64;
    } catch (error) {


        if (error instanceof Error) console.log(error.stack);
    }
}


export default async function addBlurredDataUrls(images: BizMediaProps[]): Promise<BizMediaProps[]> {
    const base64Promises = images.map(image => getBase64(image.url))


    const base64Results = await Promise.all(base64Promises)
    const photosWithBlur: BizMediaProps[] = images.map((image, i) => {
        image.blurredDataUrl = base64Results[i]
        return image
    })
    return photosWithBlur
}


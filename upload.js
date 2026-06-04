import { GoogleAIFileManager, FileState } from "@google/generative-ai/server";

// 1. API 키 입력
const apiKey = "AIzaSyCJK1aig35n4MHna9F0boE3se9fCmbK0go";
const fileManager = new GoogleAIFileManager(apiKey);

async function uploadPdf() {
    try {
        // 2. PDF 파일 업로드 (경로와 표시 이름을 설정해줘)
        const uploadResult = await fileManager.uploadFile("public/assets/synapse_game.pdf", {
            mimeType: "application/pdf",
            displayName: "synapse_game",
        });

        const fileName = uploadResult.file.name;
        console.log(`\n✅ 업로드 성공!`);
        console.log(`이 ID를 복사해서 React에서 사용해: ${fileName}`);
        console.log(`파일 URI: ${uploadResult.file.uri}\n`);

        // 3. 파일 처리 상태 확인 (ACTIVE가 되어야 질문 가능)
        let file = await fileManager.getFile(fileName);
        while (file.state === FileState.PROCESSING) {
            process.stdout.write(".");
            await new Promise((resolve) => setTimeout(resolve, 2000));
            file = await fileManager.getFile(fileName);
        }

        if (file.state === FileState.FAILED) {
            throw new Error("파일 처리 중 오류가 발생했어.");
        }

        console.log("\n🚀 이제 모든 컴퓨터에서 이 ID로 질문할 수 있어!");
    } catch (error) {
        console.error("에러 발생:", error.message);
    }
}

uploadPdf();
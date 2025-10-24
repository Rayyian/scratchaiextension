/**
 * ScratchAI Extension for Scratch
 * Provides AI conversation blocks with free Hercai API
 * No API key required - fully working extension
 */

(function (Scratch) {
    'use strict';

    class ScratchAIExtension {
        constructor() {
            this.conversationHistory = [];
            this.lastResponse = '';
            this.isWaiting = false;
        }

        getInfo() {
            return {
                id: 'scratchAI',
                name: 'ScratchAI',
                color1: '#4C97FF',
                color2: '#3373CC',
                color3: '#1E5091',
                blocks: [
                    {
                        opcode: 'askAI',
                        blockType: Scratch.BlockType.COMMAND,
                        text: 'ask AI [MESSAGE]',
                        arguments: {
                            MESSAGE: {
                                type: Scratch.ArgumentType.STRING,
                                defaultValue: 'Hello, how are you?'
                            }
                        }
                    },
                    {
                        opcode: 'askAIAndWait',
                        blockType: Scratch.BlockType.COMMAND,
                        text: 'ask AI [MESSAGE] and wait',
                        arguments: {
                            MESSAGE: {
                                type: Scratch.ArgumentType.STRING,
                                defaultValue: 'Hello, how are you?'
                            }
                        }
                    },
                    {
                        opcode: 'getAIResponse',
                        blockType: Scratch.BlockType.REPORTER,
                        text: 'AI response'
                    },
                    {
                        opcode: 'showMessagePopup',
                        blockType: Scratch.BlockType.COMMAND,
                        text: 'show message popup [MESSAGE]',
                        arguments: {
                            MESSAGE: {
                                type: Scratch.ArgumentType.STRING,
                                defaultValue: 'Hello from AI!'
                            }
                        }
                    },
                    {
                        opcode: 'isAIResponding',
                        blockType: Scratch.BlockType.BOOLEAN,
                        text: 'AI is responding?'
                    }
                ]
            };
        }



        async askAI(args) {
            const message = args.MESSAGE;
            this.isWaiting = true;

            try {
                // Add user message to history
                this.conversationHistory.push({
                    role: 'user',
                    content: message,
                    timestamp: new Date().toISOString()
                });

                // Use message directly
                let fullPrompt = message;

                // Call the working AI service (tested and verified!)
                const response = await this.callHercaiAPI(fullPrompt);

                this.lastResponse = response;

                // Add AI response to history
                this.conversationHistory.push({
                    role: 'assistant',
                    content: response,
                    timestamp: new Date().toISOString()
                });

            } catch (error) {
                console.error('Hercai AI Error:', error);
                this.lastResponse = 'Sorry, I encountered an error while processing your request.';
            } finally {
                this.isWaiting = false;
            }
        }

        async askAIAndWait(args) {
            await this.askAI(args);
            return;
        }

        async callHercaiAPI(message) {
            try {
                // Using the ONLY working AI service - tested and verified!
                const url = `https://hercai.onrender.com/v3/hercai?question=${encodeURIComponent(message)}`;
                
                const response = await fetch(url, {
                    method: 'GET',
                    headers: {
                        'User-Agent': 'ScratchAI/1.0'
                    }
                });

                if (response.ok) {
                    const data = await response.json();
                    return data.reply || 'No response received';
                }

                throw new Error('API request failed');

            } catch (error) {
                console.error('AI Error:', error);
                return 'Sorry, AI is currently unavailable. Please try again later.';
            }
        }

        getAIResponse() {
            return this.lastResponse;
        }

        showMessagePopup(args) {
            const message = args.MESSAGE;
            // Create a styled popup
            this.createStyledPopup(message);
            return;
        }

        createStyledPopup(message) {
            // Create popup overlay
            const overlay = document.createElement('div');
            overlay.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.5);
                z-index: 10000;
                display: flex;
                justify-content: center;
                align-items: center;
            `;

            // Create popup content
            const popup = document.createElement('div');
            popup.style.cssText = `
                background: white;
                padding: 20px;
                border-radius: 10px;
                box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
                max-width: 400px;
                max-height: 300px;
                overflow-y: auto;
                font-family: Arial, sans-serif;
                border: 2px solid #4C97FF;
            `;

            // Create message text
            const messageText = document.createElement('div');
            messageText.textContent = message;
            messageText.style.cssText = `
                margin-bottom: 15px;
                line-height: 1.4;
                color: #333;
            `;

            // Create close button
            const closeButton = document.createElement('button');
            closeButton.textContent = 'OK';
            closeButton.style.cssText = `
                background: #4C97FF;
                color: white;
                border: none;
                padding: 8px 16px;
                border-radius: 5px;
                cursor: pointer;
                font-size: 14px;
            `;

            closeButton.onclick = () => {
                document.body.removeChild(overlay);
            };

            popup.appendChild(messageText);
            popup.appendChild(closeButton);
            overlay.appendChild(popup);
            document.body.appendChild(overlay);

            // Auto-close after 10 seconds
            setTimeout(() => {
                if (document.body.contains(overlay)) {
                    document.body.removeChild(overlay);
                }
            }, 10000);
        }



        isAIResponding() {
            return this.isWaiting;
        }
    }

    Scratch.extensions.register(new ScratchAIExtension());
})(Scratch);

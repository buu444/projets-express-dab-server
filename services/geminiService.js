const axios = require('axios');
const aiConfig = require('../config/ai');
const logger = require('../modules/logger');

class OpenAIService {
    constructor() {
        this.client = axios.create({
            baseURL: 'https://api.openai.com/v1',
            headers: {
                'Authorization': `Bearer ${aiConfig.apiKey}`,
                'Content-Type': 'application/json'
            },
            timeout: 30000
        });
    }

    async getSuggestion(userPrompt) {
        logger.log('AI_REQUEST', 'system', `Prompt: ${userPrompt}`);

        if (aiConfig.isMock) {
            return this._getMockResponse(userPrompt);
        }

        try {
            const response = await this.client.post('/chat/completions', {
                model: aiConfig.modelName,
                messages: [
                    { role: "system", content: aiConfig.systemPrompt },
                    { role: "user", content: userPrompt }
                ],
                temperature: 0.7,
                response_format: { type: "json_object" }
            });

            let content = response.data.choices[0].message.content;
            logger.log('AI_RAW_RESPONSE', 'system', content);

            // Safety: Try to extract JSON if there's blabla around it
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                content = jsonMatch[0];
            }

            const suggestion = JSON.parse(content);
            logger.log('AI_PARSED', 'system', JSON.stringify(suggestion));
            return suggestion;

        } catch (error) {
            let errorMsg = error.message;
            if (error.response && error.response.data && error.response.data.error) {
                errorMsg = error.response.data.error.message;
            }

            console.error('OpenAI API Error Detail:', errorMsg);
            logger.log('AI_ERROR', 'system', errorMsg);

            return {
                titre: "Erreur de connexion",
                categorie: "Système",
                etapes: ["Vérifiez votre clé API", "Assurez-vous d'avoir une connexion active", `Détail : ${errorMsg}`],
                ressources: ["Fichier .env"],
                conseil: "Réessayez dans quelques instants."
            };
        }
    }

    _getMockResponse(prompt) {
        const p = prompt.toLowerCase();

        if (p.includes('goriot')) {
            return {
                titre: "Résumé : Le Père Goriot (Balzac)",
                categorie: "Études",
                etapes: [
                    "Introduction de la pension Vauquer",
                    "Le sacrifice ultime du Père Goriot pour ses filles",
                    "L'ascension sociale de Rastignac",
                    "La fin tragique et l'enterrement solitaire"
                ],
                ressources: ["Livre : La Comédie Humaine", "Note de synthèse"],
                conseil: "Lisez les passages sur Rastignac, ils sont cruciaux pour vos examens."
            };
        }

        if (p.includes('sport') || p.includes('séance')) {
            return {
                titre: "Séance Express Cité U",
                categorie: "Sport",
                etapes: ["Pompes (3 séries)", "Squats (3 séries)", "Gainage (1 min)", "Étirements"],
                ressources: ["Tapis de sol ou serviette", "Bouteille d'eau"],
                conseil: "La régularité bat l'intensité. Même 10 min comptent !"
            };
        }

        return {
            titre: "Planification Générale",
            categorie: "Organisation",
            etapes: ["Analysez votre besoin", "Priorisez vos tâches", "Passez à l'action"],
            ressources: ["Agenda", "Motivation"],
            conseil: "Divisez vos grands objectifs en petites étapes digestes."
        };
    }
}

module.exports = new OpenAIService();

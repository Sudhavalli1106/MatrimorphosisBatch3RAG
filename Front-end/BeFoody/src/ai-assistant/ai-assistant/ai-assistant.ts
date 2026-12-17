import { Component, signal } from '@angular/core';
import { AiService } from '../../services/ai';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-ai-assistant',
  imports: [CommonModule],
  templateUrl: './ai-assistant.html',
  styleUrl: './ai-assistant.css',
})
export class AiAssistant {
  question = signal('');
  answer = signal('');

  constructor(private aiService: AiService) {}

  askAI() {
    console.log("ask ai called")
    console.log("question =", this.question())
    this.aiService.askFoodAI(this.question()).subscribe({
      next: (res: any) => {
        console.log("answer = ", res.answer)
        this.answer.set(res.answer.answer);
      },
      error: (err) => {
        console.error("ask failed", err);
        this.answer.set(
          err.status === 0
            ? 'Could not reach the server (connection failed). Is the backend running on port 3000?'
            : `Server error ${err.status}: ${err.error?.error ?? err.statusText}`
        );
      },
    });
  }
}

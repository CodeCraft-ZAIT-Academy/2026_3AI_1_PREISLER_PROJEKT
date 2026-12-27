import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

export interface ActorCardData {
  id: number;
  name: string;
  profile_path: string | null;
  character?: string;
  known_for_department?: string;
}

@Component({
  selector: 'app-actor-card',
  imports: [RouterLink, MatCardModule, MatIconModule],
  templateUrl: './actor-card.html',
  styleUrl: './actor-card.css',
})
export class ActorCard {
  readonly actor = input.required<ActorCardData>();

  readonly photoUrl = computed(() => {
    const path = this.actor().profile_path;
    return path ? `https://image.tmdb.org/t/p/w185${path}` : null;
  });
}
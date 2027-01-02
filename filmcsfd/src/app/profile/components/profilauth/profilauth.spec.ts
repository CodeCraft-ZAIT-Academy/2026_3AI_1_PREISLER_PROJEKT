import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Profilauth } from './profilauth';

describe('Profilauth', () => {
  let component: Profilauth;
  let fixture: ComponentFixture<Profilauth>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Profilauth],
    }).compileComponents();

    fixture = TestBed.createComponent(Profilauth);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

package vmm.dna.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import vmm.dna.model.CalculateRequest;
import vmm.dna.model.CalculateResponse;
import vmm.dna.service.LocalAlignmentService;

@RestController
@RequestMapping(path = "/local")
@CrossOrigin("http://localhost:8080")
public class LocalAlignmentController {
    private final LocalAlignmentService localAlignmentService;

    public LocalAlignmentController(LocalAlignmentService localAlignmentService) {
        this.localAlignmentService = localAlignmentService;
    }

    @PostMapping
    public ResponseEntity<CalculateResponse> calculate(@RequestBody CalculateRequest rq) {
        return ResponseEntity.ok(localAlignmentService.calculate(rq));
    }
}
